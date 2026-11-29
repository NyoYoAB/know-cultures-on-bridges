"""Opt-in diagnostics (S-34, ADR-0008): daily event counts and scrubbed error reports.

Nothing here stores a user ID, a device ID or an IP address. Events become counts per day, name and
level ID. Error reports are scrubbed again on the server (the client already does it), truncated,
and deleted after 30 days. Event counts are deleted after 13 months (architecture, data model).
"""
import re
import threading
import time
from collections import Counter
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import delete
from sqlalchemy.orm import Session

from ..models import ClientError, EventCount

EVENT_NAMES = ("level_start", "level_complete", "hint_used", "tutorial_done")
ERROR_RETENTION = timedelta(days=30)
COUNT_RETENTION = timedelta(days=396)  # 13 months
MAX_MESSAGE = 500
MAX_STACK = 4096
PURGE_EVERY_SECONDS = 3600

_URL_QUERY = re.compile(r"(https?://[^\s?#)]+)[?#][^\s)]*")
_BEARER = re.compile(r"Bearer\s+[A-Za-z0-9._~+/-]+=*", re.IGNORECASE)
_JWT = re.compile(r"eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]*")
_LONG_TOKEN = re.compile(r"\b[A-Za-z0-9_-]{32,}\b")
_EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
_IPV4 = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")


def scrub(text: str, limit: int) -> str:
    """Remove query strings, tokens, email addresses and IPv4 addresses, then truncate."""
    text = _URL_QUERY.sub(r"\1", text)
    text = _BEARER.sub("Bearer [removed]", text)
    text = _JWT.sub("[token removed]", text)
    text = _EMAIL.sub("[email removed]", text)
    text = _IPV4.sub("[ip removed]", text)
    text = _LONG_TOKEN.sub("[removed]", text)
    return text[:limit]


def _today() -> date:
    return datetime.now(timezone.utc).date()


def record_events(db: Session, events: list[tuple[str, str]]) -> None:
    """Add (name, level_id) events to today's counts in one transaction. level_id is "" when none."""
    day = _today()
    for (name, level_id), n in Counter(events).items():
        row = db.get(EventCount, (day, name, level_id))
        if row is None:
            db.add(EventCount(day=day, name=name, level_id=level_id, count=n))
        else:
            row.count += n
    db.commit()


def record_error(db: Session, message: str, stack: str, app_version: str, platform: str) -> None:
    db.add(ClientError(
        message=scrub(message, MAX_MESSAGE),
        stack=scrub(stack, MAX_STACK),
        app_version=scrub(app_version, 32),
        platform=platform,
    ))
    db.commit()
    maybe_purge(db)


def purge_expired(db: Session, now: datetime | None = None) -> dict[str, int]:
    """The cleanup job: delete error reports older than 30 days and counts older than 13 months."""
    now = now or datetime.now(timezone.utc)
    errors = db.execute(delete(ClientError).where(ClientError.created_at < now - ERROR_RETENTION)).rowcount
    counts = db.execute(delete(EventCount).where(EventCount.day < (now - COUNT_RETENTION).date())).rowcount
    db.commit()
    return {"client_errors": errors, "event_counts": counts}


_purge_lock = threading.Lock()
_last_purge = 0.0


def maybe_purge(db: Session, clock=time.monotonic) -> bool:
    """Run purge_expired at most once an hour per process. The free hosting plan has no cron, so the
    error route runs the job; `python -m app.services.diagnostics` runs it by hand or from a cron."""
    global _last_purge
    with _purge_lock:
        now = clock()
        if _last_purge and now - _last_purge < PURGE_EVERY_SECONDS:
            return False
        _last_purge = now
    purge_expired(db)
    return True


def reset_purge_clock() -> None:
    """For tests."""
    global _last_purge
    _last_purge = 0.0


if __name__ == "__main__":  # pragma: no cover
    from ..db import get_db

    session = next(get_db())
    print(purge_expired(session))
