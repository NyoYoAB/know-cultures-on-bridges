"""App session tokens (ADR-0005): HS256 JWT, 30 days, `sub` = user UUID. No email or name inside."""
import uuid
from datetime import datetime, timedelta, timezone

import jwt

from ..config import get_settings

JWT_ISSUER = "know-cultures-on-bridges"
JWT_AUDIENCE = "kcb-app"


def create_token(user_id: uuid.UUID) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iss": JWT_ISSUER,
        "aud": JWT_AUDIENCE,
        "iat": now,
        "exp": now + timedelta(hours=settings.jwt_expiration_hours),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def verify_token(token: str) -> uuid.UUID | None:
    """Return the user UUID of a valid token, or None (bad signature, expired, wrong issuer...)."""
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
            audience=JWT_AUDIENCE,
            issuer=JWT_ISSUER,
            options={"require": ["exp", "sub", "iss", "aud"]},
        )
        return uuid.UUID(str(payload["sub"]))
    except (jwt.PyJWTError, ValueError):
        return None
