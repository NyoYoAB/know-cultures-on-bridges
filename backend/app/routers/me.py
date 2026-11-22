"""The signed-in player's account: who is signed in, export (S-33) and deletion (S-33).

Export and deletion cover every table that holds a user ID: users, identities, level_progress and
user_flags. event_counts and client_errors hold no user ID (ADR-0008), and email_codes are keyed by
a hashed address, live 10 minutes and are not linked to an account.
"""
import json
import logging
import uuid
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..dependencies import get_user_id
from ..models import Identity, LevelProgress, User, UserFlags

router = APIRouter(prefix="/api/me", tags=["account"])
log = logging.getLogger("kcb.account")


def _iso(value: datetime | None) -> str | None:
    return value.isoformat() if value else None


@router.get("")
def me(user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)) -> dict:
    """Who is signed in: the user ID, the sign-in methods, and when the account was made. No email."""
    user = db.get(User, user_id)
    providers = sorted(set(db.scalars(select(Identity.provider).where(Identity.user_id == user_id))))
    return {"userId": str(user.id), "providers": providers, "createdAt": user.created_at.isoformat()}


@router.get("/export")
def export(user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)) -> Response:
    """All server data of the signed-in user, as a JSON file download (FR-10)."""
    user = db.get(User, user_id)
    identities = db.scalars(select(Identity).where(Identity.user_id == user_id).order_by(Identity.created_at))
    levels = db.scalars(select(LevelProgress).where(LevelProgress.user_id == user_id).order_by(LevelProgress.level_id))
    flags = db.get(UserFlags, user_id)
    data = {
        "exportedAt": datetime.now(timezone.utc).isoformat(),
        "user": {"userId": str(user.id), "createdAt": _iso(user.created_at), "lastSeenAt": _iso(user.last_seen_at)},
        "identities": [
            {"provider": i.provider, "subjectHash": i.subject_hash, "createdAt": _iso(i.created_at)} for i in identities
        ],
        "progress": [
            {
                "levelId": p.level_id, "bestStars": p.best_stars,
                "firstCompletedAt": _iso(p.first_completed_at), "updatedAt": _iso(p.updated_at),
            }
            for p in levels
        ],
        "flags": {"tutorialDone": flags.tutorial_done, "updatedAt": _iso(flags.updated_at)} if flags else None,
    }
    return Response(
        content=json.dumps(data, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": 'attachment; filename="know-cultures-on-bridges-data.json"', "Cache-Control": "no-store"},
    )


class DeleteIn(BaseModel):
    confirm: Literal["DELETE"]


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(
    body: DeleteIn, user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)
) -> Response:
    """Remove every row of the user in one transaction. The token then fails, because get_user_id
    needs the user to exist. The log line has counts only, never the user ID."""
    counts = {}
    try:
        for table in (LevelProgress, UserFlags, Identity):
            counts[table.__tablename__] = db.execute(delete(table).where(table.user_id == user_id)).rowcount
        db.execute(delete(User).where(User.id == user_id))
        db.commit()  # one transaction: all rows go, or none
    except Exception:
        db.rollback()
        raise
    log.info("account deleted: %s", ", ".join(f"{k}={v}" for k, v in counts.items()))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
