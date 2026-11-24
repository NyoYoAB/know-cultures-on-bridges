"""Account deletion (S-33), shared by DELETE /api/me and the Apple re-confirm callback (S-32).

Deletion covers every table that holds a user ID: users, identities, level_progress and user_flags.
event_counts and client_errors hold no user ID (ADR-0008).
"""
import logging
import uuid

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from ..models import Identity, LevelProgress, User, UserFlags

log = logging.getLogger("kcb.account")


def has_identity(db: Session, user_id: uuid.UUID, provider: str) -> bool:
    stmt = select(Identity.id).where(Identity.user_id == user_id, Identity.provider == provider).limit(1)
    return db.scalars(stmt).first() is not None


def delete_user(db: Session, user_id: uuid.UUID, note: str = "") -> None:
    """Remove every row of the user in one transaction. The log line has counts only, never the user ID."""
    counts = {}
    try:
        for table in (LevelProgress, UserFlags, Identity):
            counts[table.__tablename__] = db.execute(delete(table).where(table.user_id == user_id)).rowcount
        db.execute(delete(User).where(User.id == user_id))
        db.commit()  # one transaction: all rows go, or none
    except Exception:
        db.rollback()
        raise
    suffix = f" ({note})" if note else ""
    log.info("account deleted: %s%s", ", ".join(f"{k}={v}" for k, v in counts.items()), suffix)
