"""Sign in with Apple (S-32, ADR-0005). Same shape as the Google flow (auth_google.py).

Flow: the app navigates to /api/auth/apple with a nonce. The server sets short-lived HttpOnly cookies
(state, nonce, platform) and sends the browser to Apple. Apple POSTs the form (`form_post`) with
`state`, `code` and `id_token` to the callback. The server checks the state against the cookie and the
id_token (signature, issuer, audience, expiry, nonce), finds or makes the user from the HMAC of the
Apple subject, and sends the browser to the same success URL as Google. Any failure goes to the fixed
error page.

Apple's POST comes from another site, so these cookies use SameSite=None (and therefore Secure):
SameSite=Lax cookies are not sent on a cross-site POST.

Account deletion with Apple re-confirm (decision 2026-11-23): POST /api/me/delete/apple gives the app
a URL to GET /api/auth/apple/delete with a short-lived ticket. That route sets the same cookies plus
an intent cookie that holds the ticket, and sends the browser to Apple. The callback then sees the
intent cookie, checks that the id_token belongs to the Apple identity of the ticket's user, exchanges
the fresh code and revokes the Apple token, and deletes the account in the same request. A failed
revocation is logged without personal data and the account is still deleted. The normal sign-in
start removes the intent cookie, so an abandoned deletion can never turn a later sign-in into one.
"""
import hmac
import logging
import re
import secrets
from typing import Literal
from urllib.parse import quote, urlencode, urlsplit

from fastapi import APIRouter, Depends, Form, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import Identity
from ..services import apple_auth
from ..services.account import delete_user
from ..services.identity import find_or_create_user, subject_hash
from ..services.tokens import create_token
from .auth_google import NATIVE, NONCE_PATTERN, limit_signin

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["auth"])

STATE_COOKIE = "kcb_apple_state"
NONCE_COOKIE = "kcb_apple_nonce"
PLATFORM_COOKIE = "kcb_apple_platform"
DELETE_COOKIE = "kcb_apple_delete"  # the deletion ticket: present only during a deletion re-confirm
COOKIE_PATH = "/api/auth"
COOKIE_MAX_AGE_SECONDS = 600
STATE_PATTERN = re.compile(r"^[A-Za-z0-9_-]{16,128}$")


def _end_url(platform: str | None) -> str:
    settings = get_settings()
    if platform == NATIVE and settings.app_deep_link_url:
        return settings.app_deep_link_url.rstrip("/")
    return f"{settings.app_base_url.rstrip('/')}/auth"


def _redirect(url: str) -> RedirectResponse:
    # 303: after Apple's POST the browser must GET the next page.
    return RedirectResponse(url=url, status_code=303)


def _clear_cookies(response: RedirectResponse) -> RedirectResponse:
    for name in (STATE_COOKIE, NONCE_COOKIE, PLATFORM_COOKIE, DELETE_COOKIE):
        response.delete_cookie(name, path=COOKIE_PATH, secure=True, samesite="none")
    return response


def _fail(platform: str | None, reason: str) -> RedirectResponse:
    """Go to the fixed error page. The reason goes to the log only, never into the URL."""
    logger.warning("Apple sign-in failed: %s", reason)
    return _clear_cookies(_redirect(f"{_end_url(platform)}/error"))


def _fail_delete(platform: str | None, reason: str) -> RedirectResponse:
    """The deletion re-confirm failed before anything was deleted: the account is kept."""
    logger.warning("Apple re-confirm for deletion failed, account kept: %s", reason)
    return _clear_cookies(_redirect(f"{_end_url(platform)}/delete-error"))


def _set_cookies(response: RedirectResponse, pairs) -> None:
    for name, value in pairs:
        response.set_cookie(
            name,
            value,
            max_age=COOKIE_MAX_AGE_SECONDS,
            path=COOKIE_PATH,
            httponly=True,
            secure=True,  # required by SameSite=None; browsers treat http://localhost as secure
            samesite="none",  # Apple's form_post is a cross-site POST
        )


def _login_origin() -> str:
    parts = urlsplit(get_settings().apple_redirect_uri)
    return f"{parts.scheme}://{parts.netloc}"


def _same(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())


@router.get("/apple", dependencies=[Depends(limit_signin)])
async def apple_start(
    request: Request,
    nonce: str = "",
    platform: Literal["web", "native"] = "web",
    hop: bool = False,
):
    """Start Sign in with Apple. The browser navigates here; it is not an API call."""
    if not NONCE_PATTERN.match(nonce):
        return _fail(platform, "bad nonce")
    if not apple_auth.is_configured():
        return _fail(platform, "APPLE_SERVICES_ID or APPLE_REDIRECT_URI is not set")
    if platform == NATIVE and not get_settings().app_deep_link_url:
        return _fail(platform, "APP_DEEP_LINK_URL is not set")

    # Native apps open the API address in the system browser: go to the callback origin first, so the
    # cookies are set where Apple posts the form.
    origin = f"{request.url.scheme}://{request.url.netloc}"
    if platform == NATIVE and not hop and origin != _login_origin():
        query = urlencode({"nonce": nonce, "platform": NATIVE, "hop": "true"})
        return RedirectResponse(url=f"{_login_origin()}/api/auth/apple?{query}", status_code=302)

    state = secrets.token_urlsafe(32)
    response = RedirectResponse(url=apple_auth.client.authorization_url(state, nonce), status_code=302)
    _set_cookies(response, ((STATE_COOKIE, state), (NONCE_COOKIE, nonce), (PLATFORM_COOKIE, platform)))
    # A sign-in is never a deletion: drop the ticket of an abandoned deletion re-confirm.
    response.delete_cookie(DELETE_COOKIE, path=COOKIE_PATH, secure=True, httponly=True, samesite="none")
    return response


@router.get("/apple/delete", dependencies=[Depends(limit_signin)])
def apple_delete_start(ticket: str = Query("", max_length=2048)):
    """Start the Apple re-confirm of an account deletion. The URL comes from POST /api/me/delete/apple."""
    claims = apple_auth.read_delete_ticket(ticket)
    if claims is None:
        return _fail_delete(None, "deletion ticket missing, expired or forged")
    platform = claims["platform"]
    if platform not in ("web", NATIVE) or not NONCE_PATTERN.match(claims["nonce"]):
        return _fail_delete(None, "deletion ticket has a bad nonce or platform")
    if not apple_auth.can_revoke():
        return _fail_delete(platform, "Apple revocation keys are not set")
    state = secrets.token_urlsafe(32)
    response = RedirectResponse(url=apple_auth.client.authorization_url(state, claims["nonce"]), status_code=302)
    _set_cookies(
        response,
        ((STATE_COOKIE, state), (NONCE_COOKIE, claims["nonce"]), (PLATFORM_COOKIE, platform), (DELETE_COOKIE, ticket)),
    )
    return response


@router.post("/apple/callback", dependencies=[Depends(limit_signin)])
def apple_callback(
    request: Request,
    state: str = Form("", max_length=128),
    id_token: str = Form("", max_length=8192),
    code: str = Form("", max_length=1024),
    error: str = Form("", max_length=64),
    db: Session = Depends(get_db),
):
    """Finish Sign in with Apple and hand the app its token in the URL fragment.

    Sync on purpose: the id_token check can fetch Apple's keys, so it runs in a worker thread.
    At sign-in the `code` is not used; only the deletion re-confirm uses it. The `user` field is
    never read.
    """
    platform = request.cookies.get(PLATFORM_COOKIE)
    cookie_state = request.cookies.get(STATE_COOKIE, "")
    nonce = request.cookies.get(NONCE_COOKIE, "")
    ticket = request.cookies.get(DELETE_COOKIE)
    if ticket:
        return _delete_after_reconfirm(db, platform, ticket, state, cookie_state, nonce, id_token, code, error)
    if error:
        return _fail(platform, "Apple returned an error (for example, the user cancelled)")
    if not STATE_PATTERN.match(state) or not cookie_state or not _same(state, cookie_state):
        return _fail(platform, "state does not match the cookie")
    if not NONCE_PATTERN.match(nonce):
        return _fail(platform, "nonce cookie missing or bad")
    if not id_token:
        return _fail(platform, "no id_token")

    try:
        subject = apple_auth.client.verify_id_token(id_token, nonce)
    except apple_auth.AppleTokenError as exc:
        return _fail(platform, f"id_token refused ({exc})")
    except Exception as exc:  # noqa: BLE001 - key fetch errors and the like end on the error page
        return _fail(platform, f"id_token check failed ({type(exc).__name__})")

    user = find_or_create_user(db, "apple", subject)
    token = create_token(user.id)
    return _clear_cookies(_redirect(f"{_end_url(platform)}/success#token={token}&nonce={quote(nonce)}"))


def _delete_after_reconfirm(
    db: Session, platform: str | None, ticket: str, state: str, cookie_state: str, nonce: str,
    id_token: str, code: str, error: str,
) -> RedirectResponse:
    """The second half of the deletion re-confirm: check, revoke the Apple token, delete the account."""
    if error:
        return _fail_delete(platform, "Apple returned an error (for example, the player cancelled)")
    if not STATE_PATTERN.match(state) or not cookie_state or not _same(state, cookie_state):
        return _fail_delete(platform, "state does not match the cookie")
    claims = apple_auth.read_delete_ticket(ticket)
    if claims is None or not NONCE_PATTERN.match(nonce) or not _same(claims["nonce"], nonce):
        return _fail_delete(platform, "deletion ticket expired or does not match the nonce")
    if not id_token:
        return _fail_delete(platform, "no id_token")
    try:
        subject = apple_auth.client.verify_id_token(id_token, nonce)
    except apple_auth.AppleTokenError as exc:
        return _fail_delete(platform, f"id_token refused ({exc})")
    except Exception as exc:  # noqa: BLE001 - key fetch errors and the like end on the error page
        return _fail_delete(platform, f"id_token check failed ({type(exc).__name__})")

    user_id = claims["user_id"]
    stmt = select(Identity.id).where(
        Identity.user_id == user_id, Identity.provider == "apple", Identity.subject_hash == subject_hash("apple", subject)
    )
    if db.scalars(stmt).first() is None:
        return _fail_delete(platform, "the Apple ID is not the one of this account (or the account is gone)")

    note = "Apple token revoked"
    try:
        if not code:
            raise apple_auth.AppleRevokeError("no authorization code")
        apple_auth.client.revoke_with_code(code)
    except Exception as exc:  # noqa: BLE001 - revocation never blocks a deletion
        note = "Apple token not revoked"
        reason = str(exc) if isinstance(exc, apple_auth.AppleRevokeError) else type(exc).__name__
        logger.warning("Apple token revocation failed (%s); account deleted anyway", reason)
    delete_user(db, user_id, note)
    return _clear_cookies(_redirect(f"{_end_url(platform)}/deleted"))
