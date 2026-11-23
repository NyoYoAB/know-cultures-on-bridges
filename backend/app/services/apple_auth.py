"""Sign in with Apple (S-32, ADR-0005): the authorization URL and the id_token check.

The flow is OpenID Connect with `response_type=code id_token` and `response_mode=form_post`. Apple
posts the signed `id_token` to the callback. The server checks its signature against Apple's public
keys (cached), the issuer, the audience (our Services ID), the expiry and the nonce. Only the subject
(`sub`) is used. No scope is asked for, so Apple sends no name and no email (data minimization).

The code is not exchanged: the app needs no Apple token after sign-in, so no client secret (private
key) is kept on the server.
"""
import hmac
from urllib.parse import urlencode

import jwt

from ..config import get_settings

ISSUER = "https://appleid.apple.com"
AUTH_URL = "https://appleid.apple.com/auth/authorize"
KEYS_URL = "https://appleid.apple.com/auth/keys"
KEYS_CACHE_SECONDS = 24 * 60 * 60  # an unknown key ID makes PyJWKClient fetch the keys again
TIMEOUT_SECONDS = 10
CLOCK_SKEW_SECONDS = 60


class AppleTokenError(Exception):
    """The id_token is not valid. The message is a short reason, never the token or a claim."""


class AppleClient:
    """The part of Sign in with Apple that the app uses."""

    def __init__(self, keys_url: str = KEYS_URL):
        self.keys = jwt.PyJWKClient(
            keys_url, cache_keys=True, cache_jwk_set=True, lifespan=KEYS_CACHE_SECONDS, timeout=TIMEOUT_SECONDS
        )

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


def _same(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())


client = AppleClient()


def is_configured() -> bool:
    settings = get_settings()
    return bool(settings.apple_services_id and settings.apple_redirect_uri)
