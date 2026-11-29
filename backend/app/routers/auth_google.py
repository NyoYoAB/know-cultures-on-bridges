"""Google sign-in (S-30, ADR-0005). Pattern from the google-oauth-jwt-auth skill.

Flow: the app navigates to /api/auth/google with a nonce. The server sets short-lived HttpOnly cookies
(state, nonce, platform) and sends the browser to Google. The callback checks the state against the
cookie, gets the Google subject, finds or makes the user, and sends the browser to
`<APP_BASE_URL>/auth/success#token=<jwt>&nonce=<nonce>` (web) or `<APP_DEEP_LINK_URL>/success#...`
(native apps). Any failure goes to the fixed error page, never with text from the request.

In production the callback is on the frontend domain: frontend/vercel.json forwards /api/auth/* here.
"""
import hmac
import logging
import re
import secrets
from typing import Literal
from urllib.parse import quote, urlencode, urlsplit

from fastapi import APIRouter, Depends, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..services import google_auth
from ..services.client_ip import client_ip
from ..services.identity import find_or_create_user
from ..services.rate_limit import RateLimiter, enforce
from ..services.tokens import create_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["auth"])

STATE_COOKIE = "kcb_oauth_state"
NONCE_COOKIE = "kcb_oauth_nonce"
PLATFORM_COOKIE = "kcb_oauth_platform"
COOKIE_PATH = "/api/auth"
COOKIE_MAX_AGE_SECONDS = 600
NONCE_PATTERN = re.compile(r"^[A-Za-z0-9-]{16,64}$")
NATIVE = "native"

# S-35: one IP may call the sign-in routes (start and callback together) 30 times in 15 minutes.
# A normal sign-in uses 2 or 3 calls. Apple sign-in (S-32) shares this limiter.
signin_per_ip = RateLimiter(limit=30, window_seconds=15 * 60)


def limit_signin(request: Request) -> None:
    """Dependency: 429 with Retry-After when one IP calls the sign-in routes too often."""
    enforce(signin_per_ip, client_ip(request))


def _end_url(platform: str | None) -> str:
    """Base URL where a sign-in ends: the web app, or the native app through its URL scheme."""
    settings = get_settings()
    if platform == NATIVE and settings.app_deep_link_url:
        return settings.app_deep_link_url.rstrip("/")
    return f"{settings.app_base_url.rstrip('/')}/auth"


def _clear_cookies(response: RedirectResponse) -> RedirectResponse:
    for name in (STATE_COOKIE, NONCE_COOKIE, PLATFORM_COOKIE):
        response.delete_cookie(name, path=COOKIE_PATH)
    return response


def _fail(platform: str | None, reason: str) -> RedirectResponse:
    """Go to the fixed error page. The reason goes to the log only, never into the URL."""
    logger.warning("Google sign-in failed: %s", reason)
    return _clear_cookies(RedirectResponse(url=f"{_end_url(platform)}/error", status_code=302))


def _login_origin() -> str:
    """Origin of the OAuth callback. The login cookies must be set on this origin."""
    parts = urlsplit(get_settings().google_redirect_uri)
    return f"{parts.scheme}://{parts.netloc}"


def _same(a: str, b: str) -> bool:
    """Constant-time compare on bytes (compare_digest refuses non-ASCII str)."""
    return hmac.compare_digest(a.encode(), b.encode())


@router.get("/google", dependencies=[Depends(limit_signin)])
async def google_start(
    request: Request,
    nonce: str = "",
    platform: Literal["web", "native"] = "web",
    hop: bool = False,
):
    """Start the Google sign-in. The browser navigates here; it is not an API call."""
    if not NONCE_PATTERN.match(nonce):
        return _fail(platform, "bad nonce")
    if not google_auth.is_configured():
        return _fail(platform, "GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is not set")
    if platform == NATIVE and not get_settings().app_deep_link_url:
        return _fail(platform, "APP_DEEP_LINK_URL is not set")

    # Native apps open the API address in the system browser. The callback can be on another origin
    # (the frontend domain), so go there first: the cookies must be set where the callback reads them.
    origin = f"{request.url.scheme}://{request.url.netloc}"
    if platform == NATIVE and not hop and origin != _login_origin():
        query = urlencode({"nonce": nonce, "platform": NATIVE, "hop": "true"})
        return RedirectResponse(url=f"{_login_origin()}/api/auth/google?{query}", status_code=302)

    state = secrets.token_urlsafe(32)
    response = RedirectResponse(url=google_auth.client.authorization_url(state, nonce), status_code=302)
    secure = not get_settings().debug
    for name, value in ((STATE_COOKIE, state), (NONCE_COOKIE, nonce), (PLATFORM_COOKIE, platform)):
        response.set_cookie(
            name,
            value,
            max_age=COOKIE_MAX_AGE_SECONDS,
            path=COOKIE_PATH,
            httponly=True,
            secure=secure,
            samesite="lax",  # must come back on the top-level redirect from Google
        )
    return response


@router.get("/google/callback", dependencies=[Depends(limit_signin)])
async def google_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    db: Session = Depends(get_db),
):
    """Finish the Google sign-in and hand the app its token in the URL fragment."""
    platform = request.cookies.get(PLATFORM_COOKIE)
    cookie_state = request.cookies.get(STATE_COOKIE)
    nonce = request.cookies.get(NONCE_COOKIE, "")
    if not code or not state or not cookie_state or not _same(state, cookie_state):
        return _fail(platform, "state does not match the cookie, or no code")
    if not NONCE_PATTERN.match(nonce):
        return _fail(platform, "nonce cookie missing or bad")

    try:
        profile = await google_auth.client.exchange_code(code)
    except Exception as exc:  # noqa: BLE001 - any Google failure ends on the error page
        # Log the type only: an error message can hold a code or a token.
        return _fail(platform, f"Google exchange failed ({type(exc).__name__})")
    subject = str(profile.get("sub") or "")
    if not subject:
        return _fail(platform, "no subject from Google")

    user = find_or_create_user(db, "google", subject)
    token = create_token(user.id)
    # A fragment is not sent to servers, and it is not in Referer headers or logs.
    url = f"{_end_url(platform)}/success#token={token}&nonce={quote(nonce)}"
    return _clear_cookies(RedirectResponse(url=url, status_code=302))
