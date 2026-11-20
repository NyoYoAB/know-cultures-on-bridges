"""Email one-time code sign-in (S-31, ADR-0005).

POST /api/auth/email/start   {email}        -> 202 always (no account enumeration)
POST /api/auth/email/verify  {email, code}  -> {"token": jwt} or 400 with fixed text

The address is used once, to send the code. It is never stored or logged: the database holds only
HMAC hashes. EMAIL_SIGNIN_ENABLED=false (the production default until a sending domain exists) turns
both routes off.
"""
import logging
import re

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..services import mailer as mailer_service
from ..services.email_codes import check_code, email_hash, issue_code, normalize_email
from ..services.identity import find_or_create_user
from ..services.rate_limit import RateLimiter, enforce
from ..services.tokens import create_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth/email", tags=["auth"])

EMAIL_PATTERN = re.compile(r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$")
BAD_CODE = "That code did not work. Check it or ask for a new one."

# Limits from the architecture: 3 starts per 15 minutes per address, 10 per hour per IP.
start_per_email = RateLimiter(limit=3, window_seconds=15 * 60)
start_per_ip = RateLimiter(limit=10, window_seconds=60 * 60)
verify_per_ip = RateLimiter(limit=30, window_seconds=15 * 60)


def reset_limits() -> None:
    """For tests."""
    for limiter in (start_per_email, start_per_ip, verify_per_ip):
        limiter.reset()


class EmailIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: str = Field(max_length=254)

    @field_validator("email")
    @classmethod
    def looks_like_email(cls, value: str) -> str:
        value = normalize_email(value)
        if not EMAIL_PATTERN.match(value):
            raise ValueError("Please enter a valid email address.")
        return value


class VerifyIn(EmailIn):
    code: str = Field(pattern=r"^\d{6}$")


def _client_ip(request: Request) -> str:
    # Behind Render, uvicorn runs with --proxy-headers, so this is the real client address.
    return request.client.host if request.client else "unknown"


def _require_enabled() -> None:
    if not get_settings().email_signin_enabled:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Email sign-in is not available yet.")


@router.post("/start", status_code=status.HTTP_202_ACCEPTED)
async def start(body: EmailIn, request: Request, db: Session = Depends(get_db)):
    """Send a 6-digit code to the address. The answer is the same for every address."""
    _require_enabled()
    enforce(start_per_ip, _client_ip(request))
    enforce(start_per_email, email_hash(body.email))
    code = issue_code(db, body.email)
    try:
        await mailer_service.get_mailer().send_code(body.email, code)
    except Exception as exc:  # noqa: BLE001 - the answer must not show whether sending worked
        logger.error("Sign-in code not sent (%s)", type(exc).__name__)
    return {"status": "sent"}


@router.post("/verify")
def verify(body: VerifyIn, request: Request, db: Session = Depends(get_db)):
    """Check the code and return the app token. Wrong, old or dead codes all get the same answer."""
    _require_enabled()
    enforce(verify_per_ip, _client_ip(request))
    if not check_code(db, body.email, body.code):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=BAD_CODE)
    user = find_or_create_user(db, "email", normalize_email(body.email))
    return {"token": create_token(user.id)}
