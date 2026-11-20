"""Shared FastAPI dependencies."""
import uuid

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from .db import get_db
from .models import User
from .services.tokens import verify_token

UNAUTHORIZED = HTTPException(
    status_code=401,
    detail="Please sign in to continue.",
    headers={"WWW-Authenticate": "Bearer"},
)


def get_user_id(request: Request, db: Session = Depends(get_db)) -> uuid.UUID:
    """Return the user ID from the Bearer token, or stop the request with 401.

    The ID never comes from the body or the query. The user must still exist, so the token of a
    deleted account stops working at once (S-33). There is no anonymous fallback, also not in DEBUG.
    """
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise UNAUTHORIZED
    user_id = verify_token(auth[len("Bearer "):].strip())
    if user_id is None or db.get(User, user_id) is None:
        raise UNAUTHORIZED
    return user_id
