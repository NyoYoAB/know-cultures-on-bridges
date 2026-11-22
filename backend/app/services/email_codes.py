"""One-time email codes (S-31, ADR-0005).

Only hashes are stored: the subject is HMAC(pepper, "email:<address>") and the code is
HMAC(pepper, "<subject hash>:<code>"). A code works for 10 minutes and dies after 5 wrong tries.
"""
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import EmailCode
from .identity import subject_hash

CODE_TTL = timedelta(minutes=10)
MAX_ATTEMPTS = 5


def normalize_email(email: str) -> str:
    return email.strip().lower()


def email_hash(email: str) -> str:
    return subject_hash("email", normalize_email(email))


def _code_hash(subject: str, code: str) -> str:
    pepper = get_settings().identity_pepper.encode()
    return hmac.new(pepper, f"{subject}:{code}".encode(), hashlib.sha256).hexdigest()


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _aware(value: datetime) -> datetime:
    """SQLite gives naive datetimes back; they are stored in UTC."""
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def issue_code(db: Session, email: str) -> str:
    """Make a new 6-digit code for the address. Older codes for it stop working. Returns the code."""
    subject = email_hash(email)
    code = f"{secrets.randbelow(1_000_000):06d}"
    db.execute(delete(EmailCode).where(EmailCode.subject_hash == subject))
    db.execute(delete(EmailCode).where(EmailCode.expires_at < _now()))  # keep the table small
    db.add(EmailCode(subject_hash=subject, code_hash=_code_hash(subject, code), attempts=0, expires_at=_now() + CODE_TTL))
    db.commit()
    return code


def check_code(db: Session, email: str, code: str) -> bool:
    """True once for the right code. A wrong code counts a try; the 5th wrong try or expiry kills it."""
    subject = email_hash(email)
    row = db.scalars(select(EmailCode).where(EmailCode.subject_hash == subject)).first()
    if row is None:
        return False
    if _aware(row.expires_at) <= _now() or row.attempts >= MAX_ATTEMPTS:
        db.delete(row)
        db.commit()
        return False
    if hmac.compare_digest(row.code_hash, _code_hash(subject, code)):
        db.delete(row)  # one use only
        db.commit()
        return True
    row.attempts += 1
    if row.attempts >= MAX_ATTEMPTS:
        db.delete(row)
    db.commit()
    return False
