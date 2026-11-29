"""Pluggable sender for sign-in codes (S-31).

EMAIL_PROVIDER selects the sender:
- "console" (default, development and tests only): logs the code, never the address.
- "resend": the Resend HTTP API, with EMAIL_API_KEY and EMAIL_FROM. The provider is a launch TODO for
  the user (it becomes a data processor in the privacy policy); add another class here to change it.

The address is used only to send the message. It is never logged or stored.
"""
import logging

import httpx

from ..config import get_settings

logger = logging.getLogger(__name__)
TIMEOUT_SECONDS = 10


class MailerError(Exception):
    """The provider did not accept the message. The text never holds the address or the code."""


def _body(code: str) -> tuple[str, str]:
    app = get_settings().app_name
    subject = f"Your {app} sign-in code"
    text = (
        f"Your sign-in code is {code}.\n\n"
        "It works for 10 minutes. If you did not ask for it, you can ignore this email."
    )
    return subject, text


class ConsoleMailer:
    """Development sender: writes the code to the log."""

    async def send_code(self, to: str, code: str) -> None:  # noqa: ARG002 - the address is not logged
        logger.info("Sign-in code (console mailer, development only): %s", code)


class ResendMailer:
    """Sends the code through the Resend API."""

    URL = "https://api.resend.com/emails"

    async def send_code(self, to: str, code: str) -> None:
        settings = get_settings()
        subject, text = _body(code)
        payload = {"from": settings.email_from, "to": [to], "subject": subject, "text": text}
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as http:
            response = await http.post(
                self.URL, json=payload, headers={"Authorization": f"Bearer {settings.email_api_key}"}
            )
        if response.status_code >= 300:
            raise MailerError(f"mail provider answered HTTP {response.status_code}")


def make_mailer():
    provider = get_settings().email_provider
    if provider == "resend":
        return ResendMailer()
    return ConsoleMailer()


mailer = None  # made on first use, so settings in tests apply; tests replace it with FakeMailer


def get_mailer():
    global mailer
    if mailer is None:
        mailer = make_mailer()
    return mailer
