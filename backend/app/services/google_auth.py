"""Google OAuth (authorization code flow, OpenID Connect).

Only the Google subject (`sub`) is used. The email, name, and picture are not read or stored
(ADR-0005, data minimization). Tests replace `client` with `tests.fakes.FakeGoogle`.
"""
from urllib.parse import urlencode

import httpx

from ..config import get_settings

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"
TIMEOUT_SECONDS = 10


class GoogleError(Exception):
    """Google refused the code or did not answer. The message never holds a token or a code."""


class GoogleClient:
    """The part of Google OAuth that the app uses."""

    def authorization_url(self, state: str, nonce: str) -> str:
        settings = get_settings()
        params = {
            "client_id": settings.google_client_id,
            "redirect_uri": settings.google_redirect_uri,
            "response_type": "code",
            "scope": "openid",  # the subject only: no email or profile scope
            "state": state,
            "nonce": nonce,
            "prompt": "select_account",
        }
        return f"{AUTH_URL}?{urlencode(params)}"

    async def exchange_code(self, code: str) -> dict:
        """Exchange the code, then read the subject from the userinfo endpoint. Returns {"sub": ...}."""
        settings = get_settings()
        data = {
            "client_id": settings.google_client_id,
            "client_secret": settings.google_client_secret,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": settings.google_redirect_uri,
        }
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as http:
            token_response = await http.post(TOKEN_URL, data=data)
            if token_response.status_code != 200:
                raise GoogleError(f"token exchange failed: HTTP {token_response.status_code}")
            access_token = token_response.json().get("access_token")
            if not access_token:
                raise GoogleError("token exchange gave no access token")
            info_response = await http.get(USERINFO_URL, headers={"Authorization": f"Bearer {access_token}"})
        if info_response.status_code != 200:
            raise GoogleError(f"userinfo failed: HTTP {info_response.status_code}")
        subject = info_response.json().get("sub")
        if not subject:
            raise GoogleError("userinfo gave no subject")
        return {"sub": str(subject)}


client = GoogleClient()


def is_configured() -> bool:
    settings = get_settings()
    return bool(settings.google_client_id and settings.google_client_secret)
