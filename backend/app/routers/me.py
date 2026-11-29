"""The signed-in player's account: who is signed in, export (S-33) and deletion (S-33).

Export and deletion cover every table that holds a user ID: users, identities, level_progress and
user_flags. event_counts and client_errors hold no user ID (ADR-0008), and email_codes are keyed by
a hashed address, live 10 minutes and are not linked to an account.
"""
import json
import logging
import uuid
from urllib.parse import urlencode, urlsplit
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..dependencies import get_user_id
from ..models import Identity, LevelProgress, User, UserFlags
from ..services import apple_auth
from ..services.account import delete_user, has_identity
from .auth_google import NONCE_PATTERN, limit_signin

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
    # Only after the Apple re-confirm step failed or the player cancelled it: delete without revoking.
    apple_revocation: Literal["skipped"] | None = Field(default=None, alias="appleRevocation")


APPLE_RECONFIRM_REQUIRED = "apple_reconfirm_required"


def _needs_apple_reconfirm(db: Session, user_id: uuid.UUID) -> bool:
    return apple_auth.can_revoke() and has_identity(db, user_id, "apple")


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(
    body: DeleteIn, user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)
) -> Response:
    """Remove every row of the user in one transaction. The token then fails, because get_user_id
    needs the user to exist.

    A player with an Apple identity gets 409 `apple_reconfirm_required` (when the server can revoke
    Apple tokens): the app then uses POST /api/me/delete/apple. With `appleRevocation: "skipped"` the
    account is deleted at once, so the Apple step never blocks a deletion.
    """
    if body.apple_revocation is None and _needs_apple_reconfirm(db, user_id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=APPLE_RECONFIRM_REQUIRED)
    note = "Apple revocation skipped by the player" if body.apple_revocation else ""
    if note:
        log.warning("Apple token not revoked: the player skipped the re-confirm step")
    delete_user(db, user_id, note)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


class AppleDeleteIn(BaseModel):
    confirm: Literal["DELETE"]
    nonce: str = Field(min_length=16, max_length=64, pattern=NONCE_PATTERN.pattern)
    platform: Literal["web", "native"] = "web"


@router.post("/delete/apple", dependencies=[Depends(limit_signin)])
def start_apple_delete(
    body: AppleDeleteIn, user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)
) -> dict:
    """Start the Apple re-confirm step of an account deletion (S-32, decision 2026-11-23).

    Returns `{"url": ...}`: the app navigates there (web: same tab; native: system browser). After
    Apple, the server revokes the Apple token, deletes the account, and ends on `<auth end>/deleted`
    (or `<auth end>/delete-error`, account kept). 409 if this player or this server has no Apple step.
    """
    if not _needs_apple_reconfirm(db, user_id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="apple_reconfirm_not_needed")
    if body.platform == "native" and not get_settings().app_deep_link_url:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="apple_reconfirm_not_needed")
    ticket = apple_auth.create_delete_ticket(user_id, body.nonce, body.platform)
    origin = urlsplit(get_settings().apple_redirect_uri)
    return {"url": f"{origin.scheme}://{origin.netloc}/api/auth/apple/delete?{urlencode({'ticket': ticket})}"}
