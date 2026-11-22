"""Sign-in identities (ADR-0005): provider subjects are stored only as an HMAC with the server pepper.

All sign-in methods (Google, Apple, email code) use `find_or_create_user`, so one person with one
provider account always gets the same user.
"""
import hashlib
import hmac
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import Identity, User

PROVIDERS = ("google", "apple", "email")


def subject_hash(provider: str, subject: str) -> str:
    """HMAC-SHA256(IDENTITY_PEPPER, "<provider>:<subject>") as hex. The raw subject is never stored."""
    if provider not in PROVIDERS:
        raise ValueError(f"unknown provider: {provider}")
    pepper = get_settings().identity_pepper.encode()
    return hmac.new(pepper, f"{provider}:{subject}".encode(), hashlib.sha256).hexdigest()


def find_or_create_user(db: Session, provider: str, subject: str) -> User:
    """Return the user of this provider identity. Make the user and the identity on first sign-in."""
    digest = subject_hash(provider, subject)
    stmt = select(Identity).where(Identity.provider == provider, Identity.subject_hash == digest)
    identity = db.scalars(stmt).first()
    now = datetime.now(timezone.utc)
    if identity is not None:
        user = db.get(User, identity.user_id)
        user.last_seen_at = now
        db.commit()
        return user

    user = User(created_at=now, last_seen_at=now)
    user.identities.append(Identity(provider=provider, subject_hash=digest, created_at=now))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        # Two sign-ins of a new account at the same time: the other one made the identity first.
        db.rollback()
        identity = db.scalars(stmt).one()
        return db.get(User, identity.user_id)
    return user
