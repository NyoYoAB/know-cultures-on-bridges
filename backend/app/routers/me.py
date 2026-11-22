"""The signed-in player's account (architecture: GET /api/me). S-33 adds export and deletion here."""
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..dependencies import get_user_id
from ..models import Identity, User

router = APIRouter(prefix="/api/me", tags=["account"])


@router.get("")
def me(user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)) -> dict:
    """Who is signed in: the user ID, the sign-in methods, and when the account was made. No email."""
    user = db.get(User, user_id)
    providers = sorted(set(db.scalars(select(Identity.provider).where(Identity.user_id == user_id))))
    return {"userId": str(user.id), "providers": providers, "createdAt": user.created_at.isoformat()}
