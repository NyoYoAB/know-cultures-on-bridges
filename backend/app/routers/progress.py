"""Progress sync API (S-29): GET and PUT /api/progress."""
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel
from sqlalchemy.orm import Session

from ..db import get_db
from ..dependencies import get_user_id
from ..services import progress

router = APIRouter(prefix="/api/progress", tags=["progress"])

LEVEL_ID_PATTERN = r"^w[1-9]-l\d{2}$"
MAX_LEVELS = 500


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="forbid")


class LevelEntry(CamelModel):
    level_id: str = Field(pattern=LEVEL_ID_PATTERN, max_length=8)
    best_stars: int = Field(ge=1, le=3)
    first_completed_at: datetime | None = None


class ProgressIn(CamelModel):
    levels: list[LevelEntry] = Field(default_factory=list, max_length=MAX_LEVELS)
    tutorial_done: bool = False


class ProgressOut(CamelModel):
    levels: list[LevelEntry]
    tutorial_done: bool
    server_time: datetime


def _out(entries: dict[str, progress.Entry], tutorial_done: bool) -> ProgressOut:
    levels = [
        LevelEntry(level_id=k, best_stars=v.best_stars, first_completed_at=v.first_completed_at)
        for k, v in sorted(entries.items())
    ]
    return ProgressOut(levels=levels, tutorial_done=tutorial_done, server_time=datetime.now(timezone.utc))


@router.get("", response_model=ProgressOut, response_model_by_alias=True)
def get_progress(user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)) -> ProgressOut:
    return _out(*progress.load(db, user_id))


@router.put("", response_model=ProgressOut, response_model_by_alias=True)
def put_progress(
    body: ProgressIn, user_id: uuid.UUID = Depends(get_user_id), db: Session = Depends(get_db)
) -> ProgressOut:
    """Merge the full local progress of the client and return the merged state (ADR-0004).

    The user comes only from the token. The body has no user field, and unknown fields are refused.
    """
    incoming: dict[str, progress.Entry] = {}
    for e in body.levels:  # duplicates inside one request merge too
        merged = progress.merge_entry(incoming.get(e.level_id), progress.Entry(e.best_stars, e.first_completed_at))
        assert merged is not None
        incoming[e.level_id] = merged
    return _out(*progress.apply(db, user_id, incoming, body.tutorial_done))
