"""Opt-in diagnostics API (S-34, ADR-0008). No sign-in: the client sends only when the player opted in.

POST /api/diagnostics/events  {"events": [{"name", "levelId?"}]}   (1-50, allow-listed names) -> 204
POST /api/diagnostics/errors  {"message", "stack", "appVersion", "platform"}                  -> 204

The IP address is used only in memory, for the rate limits. It is never stored or logged.
"""
from typing import Literal

from fastapi import APIRouter, Depends, Request, Response, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from ..db import get_db
from ..services import diagnostics
from ..services.client_ip import client_ip
from ..services.rate_limit import RateLimiter, enforce

router = APIRouter(prefix="/api/diagnostics", tags=["diagnostics"])

events_per_ip = RateLimiter(limit=60, window_seconds=600)
errors_per_ip = RateLimiter(limit=20, window_seconds=600)


def reset_limits() -> None:
    """For tests."""
    events_per_ip.reset()
    errors_per_ip.reset()


class EventIn(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)
    name: Literal["level_start", "level_complete", "hint_used", "tutorial_done"]
    level_id: str | None = Field(default=None, alias="levelId", max_length=6, pattern=r"^w[1-9]-l[0-9]{2}$")


class EventsIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    events: list[EventIn] = Field(min_length=1, max_length=50)


class ErrorIn(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)
    message: str = Field(min_length=1, max_length=2000)
    stack: str = Field(default="", max_length=16000)
    app_version: str = Field(alias="appVersion", min_length=1, max_length=32, pattern=r"^[A-Za-z0-9._+-]+$")
    platform: Literal["web", "android", "ios"]


@router.post("/events", status_code=status.HTTP_204_NO_CONTENT)
def post_events(body: EventsIn, request: Request, db: Session = Depends(get_db)) -> Response:
    enforce(events_per_ip, client_ip(request))
    diagnostics.record_events(db, [(e.name, e.level_id or "") for e in body.events])
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/errors", status_code=status.HTTP_204_NO_CONTENT)
def post_error(body: ErrorIn, request: Request, db: Session = Depends(get_db)) -> Response:
    enforce(errors_per_ip, client_ip(request))
    diagnostics.record_error(db, body.message, body.stack, body.app_version, body.platform)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
