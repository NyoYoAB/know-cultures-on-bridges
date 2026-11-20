"""Application settings from environment variables, and the check for a safe start."""
import os
from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

PLACEHOLDER_JWT_SECRET = "change-me"
MIN_JWT_SECRET_LENGTH = 32
MIN_PEPPER_LENGTH = 32


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_name: str = "Know Cultures on Bridges"
    debug: bool = False  # DEBUG=true turns on /docs and allows a weak JWT secret: local only
    app_base_url: str = "http://localhost:5173"

    # JWT (used by the google-oauth-jwt-auth skill)
    jwt_secret_key: str = PLACEHOLDER_JWT_SECRET
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 720  # 30 days (ADR-0005)

    # HMAC key for provider subjects and emails: the server stores only
    # HMAC-SHA256(identity_pepper, subject), never the raw value (ADR-0005).
    identity_pepper: str = ""

    # Postgres in production (ADR-0006). Empty until the database story (S-29).
    database_url: str = ""

    # CORS: comma-separated list of origins. '*' is refused.
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Other settings (Google, Apple, email) are added by their stories.

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",  # an old .env with removed settings must not stop the app
    )

    @property
    def cors_origin_list(self) -> List[str]:
        """CORS_ORIGINS as a list, without spaces or empty items."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


def in_production() -> bool:
    """True on Render, which sets RENDER, or when ENVIRONMENT=production."""
    return bool(os.environ.get("RENDER")) or os.environ.get("ENVIRONMENT", "").lower() == "production"


def validate_settings(settings: Settings) -> None:
    """Raise RuntimeError for settings that are not safe outside local development.

    DEBUG=true stops the start in production. Otherwise DEBUG=true skips the other
    checks. All problems are collected, so the operator sees them in one start.
    """
    if settings.debug:
        if in_production():
            raise RuntimeError("Unsafe configuration: DEBUG=true is not allowed in production")
        return
    problems = []
    if (
        settings.jwt_secret_key == PLACEHOLDER_JWT_SECRET
        or len(settings.jwt_secret_key) < MIN_JWT_SECRET_LENGTH
    ):
        problems.append(
            f"JWT_SECRET_KEY must be a random value of at least {MIN_JWT_SECRET_LENGTH} characters"
        )
    if len(settings.identity_pepper) < MIN_PEPPER_LENGTH:
        problems.append(
            f"IDENTITY_PEPPER must be a random value of at least {MIN_PEPPER_LENGTH} characters"
        )
    if settings.jwt_algorithm not in ("HS256", "HS384", "HS512"):
        problems.append("JWT_ALGORITHM must be HS256, HS384, or HS512")
    if "*" in settings.cors_origin_list:
        problems.append("CORS_ORIGINS must list origins; '*' is not allowed")
    if in_production() and not settings.database_url:
        problems.append("DATABASE_URL must be set in production (Postgres)")
    # Later stories add their checks here (sign-in keys).
    if problems:
        raise RuntimeError("Unsafe configuration: " + "; ".join(problems))


@lru_cache()
def get_settings() -> Settings:
    """Make and check the settings once, then return the same instance."""
    settings = Settings()
    validate_settings(settings)
    return settings
