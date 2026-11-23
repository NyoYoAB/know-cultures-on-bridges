"""Sign in with Apple (S-32, ADR-0005): the authorization URL and the id_token check.

The flow is OpenID Connect with `response_type=code id_token` and `response_mode=form_post`. Apple
posts the signed `id_token` to the callback. The server checks its signature against Apple's public
keys (cached), the issuer, the audience (our Services ID), the expiry and the nonce. Only the subject
(`sub`) is used. No scope is asked for, so Apple sends no name and no email (data minimization).

At sign-in the code is not exchanged: the app needs no Apple token, so none is stored.

Account deletion (user decision 2026-11-23, "re-confirm at deletion"): a player with an Apple identity
signs in with Apple once more. The server exchanges that fresh code at Apple's token endpoint (client
secret = a short ES256 JWT signed with the .p8 key) and revokes the token it gets back, so the app no
longer appears under the player's Apple ID. A failed revocation never stops the deletion.
"""
import hmac
import time
import uuid
from urllib.parse import urlencode

import httpx
import jwt

from ..config import get_settings

ISSUER = "https://appleid.apple.com"
AUTH_URL = "https://appleid.apple.com/auth/authorize"
KEYS_URL = "https://appleid.apple.com/auth/keys"
TOKEN_URL = "https://appleid.apple.com/auth/token"
REVOKE_URL = "https://appleid.apple.com/auth/revoke"
CLIENT_SECRET_SECONDS = 300  # Apple allows up to 6 months; one call needs a few seconds
DELETE_TICKET_AUDIENCE = "kcb-apple-delete"  # never accepted as a session token (that is "kcb-app")
DELETE_TICKET_SECONDS = 600
KEYS_CACHE_SECONDS = 24 * 60 * 60  # an unknown key ID makes PyJWKClient fetch the keys again
TIMEOUT_SECONDS = 10
CLOCK_SKEW_SECONDS = 60


class AppleTokenError(Exception):
    """The id_token is not valid. The message is a short reason, never the token or a claim."""


class AppleRevokeError(Exception):
    """The code exchange or the revocation failed. The message is a short reason, never a token or code."""


class AppleClient:
    """The part of Sign in with Apple that the app uses. Tests give a fake `transport` for Apple's endpoints."""

    def __init__(self, keys_url: str = KEYS_URL, transport: httpx.BaseTransport | None = None):
        self.keys = jwt.PyJWKClient(
            keys_url, cache_keys=True, cache_jwk_set=True, lifespan=KEYS_CACHE_SECONDS, timeout=TIMEOUT_SECONDS
        )
        self.transport = transport

    def authorization_url(self, state: str, nonce: str) -> str:
        settings = get_settings()
        params = {
            "client_id": settings.apple_services_id,
            "redirect_uri": settings.apple_redirect_uri,
            "response_type": "code id_token",
            "response_mode": "form_post",
            "state": state,
            "nonce": nonce,
        }
        return f"{AUTH_URL}?{urlencode(params)}"

    def verify_id_token(self, id_token: str, nonce: str) -> str:
        """Return the Apple subject of a valid id_token. Raise AppleTokenError otherwise.

        Blocking (it can fetch the keys): call it from a sync route, which runs in a thread.
        """
        try:
            signing_key = self.keys.get_signing_key_from_jwt(id_token)
            claims = jwt.decode(
                id_token,
                signing_key.key,
                algorithms=["RS256"],
                audience=get_settings().apple_services_id,
                issuer=ISSUER,
                leeway=CLOCK_SKEW_SECONDS,
                options={"require": ["iss", "aud", "exp", "iat", "sub", "nonce"]},
            )
        except jwt.PyJWTError as exc:
            raise AppleTokenError(type(exc).__name__) from None
        claimed_nonce = claims.get("nonce")
        if not isinstance(claimed_nonce, str) or not _same(claimed_nonce, nonce):
            raise AppleTokenError("nonce does not match")
        subject = claims.get("sub")
        if not isinstance(subject, str) or not subject:
            raise AppleTokenError("no subject")
        return subject

    def client_secret(self) -> str:
        """The ES256 client secret that Apple's token and revoke endpoints ask for."""
        settings = get_settings()
        now = int(time.time())
        claims = {
            "iss": settings.apple_team_id,
            "iat": now,
            "exp": now + CLIENT_SECRET_SECONDS,
            "aud": ISSUER,
            "sub": settings.apple_services_id,
        }
        key = settings.apple_private_key.replace("\\n", "\n")
        return jwt.encode(claims, key, algorithm="ES256", headers={"kid": settings.apple_key_id})

    def revoke_with_code(self, code: str) -> None:
        """Exchange a fresh authorization code, then revoke the refresh token (or the access token).

        Blocking: call it from a sync route. Raise AppleRevokeError if a step fails. The tokens live
        only in this function and are never logged or stored.
        """
        settings = get_settings()
        try:
            secret = self.client_secret()
        except (jwt.PyJWTError, ValueError, TypeError) as exc:
            raise AppleRevokeError(f"client secret not signed ({type(exc).__name__})") from None
        base = {"client_id": settings.apple_services_id, "client_secret": secret}
        try:
            with httpx.Client(timeout=TIMEOUT_SECONDS, transport=self.transport) as http:
                exchange = http.post(
                    TOKEN_URL,
                    data={**base, "code": code, "grant_type": "authorization_code", "redirect_uri": settings.apple_redirect_uri},
                )
                if exchange.status_code != 200:
                    raise AppleRevokeError(f"code exchange failed: HTTP {exchange.status_code}")
                tokens = exchange.json()
                if not isinstance(tokens, dict):
                    raise AppleRevokeError("code exchange gave no token")
                for hint in ("refresh_token", "access_token"):
                    token = tokens.get(hint)
                    if isinstance(token, str) and token:
                        break
                else:
                    raise AppleRevokeError("code exchange gave no token")
                revoke = http.post(REVOKE_URL, data={**base, "token": token, "token_type_hint": hint})
                if revoke.status_code != 200:
                    raise AppleRevokeError(f"revoke failed: HTTP {revoke.status_code}")
        except httpx.HTTPError as exc:
            raise AppleRevokeError(f"Apple did not answer ({type(exc).__name__})") from None
        except ValueError:
            raise AppleRevokeError("Apple sent a response that is not JSON") from None


def create_delete_ticket(user_id: uuid.UUID, nonce: str, platform: str) -> str:
    """A short-lived signed ticket that starts the Apple re-confirm step of an account deletion.

    It is not a session token (other audience). Alone it deletes nothing: the callback also needs a
    valid id_token for the Apple identity of the same user.
    """
    settings = get_settings()
    now = int(time.time())
    claims = {
        "sub": str(user_id), "aud": DELETE_TICKET_AUDIENCE, "iat": now, "exp": now + DELETE_TICKET_SECONDS,
        "nonce": nonce, "platform": platform,
    }
    return jwt.encode(claims, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def read_delete_ticket(ticket: str) -> dict | None:
    """Return {"user_id", "nonce", "platform"} of a valid ticket, or None."""
    settings = get_settings()
    try:
        claims = jwt.decode(
            ticket, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm], audience=DELETE_TICKET_AUDIENCE,
            options={"require": ["sub", "aud", "exp", "nonce", "platform"]},
        )
        return {"user_id": uuid.UUID(str(claims["sub"])), "nonce": str(claims["nonce"]), "platform": str(claims["platform"])}
    except (jwt.PyJWTError, ValueError):
        return None


def _same(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())


client = AppleClient()


def is_configured() -> bool:
    settings = get_settings()
    return bool(settings.apple_services_id and settings.apple_redirect_uri)


def can_revoke() -> bool:
    """True when the server has the key to revoke Apple tokens, so deletion asks for the re-confirm step."""
    settings = get_settings()
    return is_configured() and bool(settings.apple_team_id and settings.apple_key_id and settings.apple_private_key)
