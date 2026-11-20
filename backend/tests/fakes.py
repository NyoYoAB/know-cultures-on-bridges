"""Fakes for the external services: Google, Apple and the email sender.

A fake copies only the part of the real client that the app uses. It keeps the
call arguments, so a test can assert what the app sent. No fake opens a socket.
The auth stories (S-30, S-31, S-32) wire a fake in with monkeypatch, at the place
where the app keeps its client.
"""
import re


class FakeGoogle:
    """Stands in for the Google OAuth token exchange and user info call."""

    def __init__(self, subject: str = "google-sub-1", email: str = "player@example.com"):
        self.subject = subject
        self.email = email
        self.fail_with: Exception | None = None
        self.calls: list[dict] = []

    def authorization_url(self, state: str, nonce: str) -> str:
        return f"https://accounts.google.test/auth?state={state}&nonce={nonce}"

    async def exchange_code(self, code: str) -> dict:
        self.calls.append({"method": "exchange_code", "code": code})
        if self.fail_with is not None:
            raise self.fail_with
        if code != "good-code":
            raise ValueError("invalid_grant")
        return {"sub": self.subject, "email": self.email, "email_verified": True}


class FakeApple:
    """Stands in for Sign in with Apple. Tests for the real id_token check sign with their own test key."""

    def __init__(self, subject: str = "apple-sub-1", email: str | None = "relay@privaterelay.test"):
        self.subject = subject
        self.email = email
        self.fail_with: Exception | None = None
        self.calls: list[dict] = []

    def authorization_url(self, state: str, nonce: str) -> str:
        return f"https://appleid.apple.test/auth?state={state}&nonce={nonce}"

    async def exchange_code(self, code: str) -> dict:
        self.calls.append({"method": "exchange_code", "code": code})
        if self.fail_with is not None:
            raise self.fail_with
        if code != "good-code":
            raise ValueError("invalid_grant")
        claims = {"sub": self.subject}
        if self.email:
            claims["email"] = self.email
        return claims


class FakeMailer:
    """Stands in for the email service. It keeps each message, so a test can read the code."""

    def __init__(self):
        self.sent: list[dict] = []
        self.fail_with: Exception | None = None

    async def send_code(self, to: str, code: str) -> None:
        if self.fail_with is not None:
            raise self.fail_with
        self.sent.append({"to": to, "code": code})

    def last_code(self) -> str:
        """The six-digit code of the last message."""
        code = self.sent[-1]["code"]
        assert re.fullmatch(r"\d{6}", code), f"not a 6 digit code: {code!r}"
        return code
