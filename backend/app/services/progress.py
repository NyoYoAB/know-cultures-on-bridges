"""Progress merge (ADR-0004): max stars, earliest completion, tutorial OR.

The merge is commutative, associative and idempotent, so retries and many devices are safe.
"""
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..models import LevelProgress, User, UserFlags, utcnow


@dataclass(frozen=True)
class Entry:
    best_stars: int
    first_completed_at: datetime | None


def as_utc(dt: datetime | None) -> datetime | None:
    """SQLite drops the time zone; treat naive values as UTC."""
    if dt is None:
        return None
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)


def merge_entry(a: Entry | None, b: Entry | None) -> Entry | None:
    """Merge two results for one level. None means "no result"."""
    if a is None:
        return b
    if b is None:
        return a
    times = [t for t in (as_utc(a.first_completed_at), as_utc(b.first_completed_at)) if t is not None]
    return Entry(max(a.best_stars, b.best_stars), min(times) if times else None)


def merge_maps(a: dict[str, Entry], b: dict[str, Entry]) -> dict[str, Entry]:
    out: dict[str, Entry] = {}
    for k in a.keys() | b.keys():
        merged = merge_entry(a.get(k), b.get(k))
        assert merged is not None
        out[k] = merged
    return out


def load(db: Session, user_id: uuid.UUID) -> tuple[dict[str, Entry], bool]:
    rows = db.scalars(select(LevelProgress).where(LevelProgress.user_id == user_id)).all()
    flags = db.get(UserFlags, user_id)
    return (
        {r.level_id: Entry(r.best_stars, as_utc(r.first_completed_at)) for r in rows},
        bool(flags and flags.tutorial_done),
    )


def _write(db: Session, user_id: uuid.UUID, incoming: dict[str, Entry], tutorial_done: bool) -> None:
    rows = {
        r.level_id: r
        for r in db.scalars(
            select(LevelProgress).where(LevelProgress.user_id == user_id).with_for_update()
        ).all()
    }
    for level_id, entry in incoming.items():
        row = rows.get(level_id)
        if row is None:
            db.add(LevelProgress(user_id=user_id, level_id=level_id, best_stars=entry.best_stars,
                                 first_completed_at=as_utc(entry.first_completed_at)))
            continue
        stored = Entry(row.best_stars, as_utc(row.first_completed_at))
        merged = merge_entry(stored, entry)
        if merged is not None and merged != stored:
            row.best_stars, row.first_completed_at = merged.best_stars, merged.first_completed_at
    flags = db.get(UserFlags, user_id)
    if flags is None:
        db.add(UserFlags(user_id=user_id, tutorial_done=tutorial_done))
    elif tutorial_done and not flags.tutorial_done:
        flags.tutorial_done = True
    user = db.get(User, user_id)
    if user is not None:
        user.last_seen_at = utcnow()


def apply(db: Session, user_id: uuid.UUID, incoming: dict[str, Entry], tutorial_done: bool) -> tuple[dict[str, Entry], bool]:
    """Merge incoming progress into the stored progress and return the merged state."""
    for attempt in range(2):  # a parallel first insert of the same row can conflict once
        try:
            _write(db, user_id, incoming, tutorial_done)
            db.commit()
            break
        except IntegrityError:
            db.rollback()
            if attempt == 1:
                raise
    return load(db, user_id)
