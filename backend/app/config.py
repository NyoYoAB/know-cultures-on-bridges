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

    # Google sign-in (S-30). Without both keys the Google button ends on the error page.
    # In production the redirect URI uses the frontend domain (vercel.json forwards /api/auth/*).
    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = "http://localhost:8000/api/auth/google/callback"

    # Native apps: where a sign-in ends, e.g. "<app-scheme>://auth". Empty = native sign-in is off.
    app_deep_link_url: str = ""

    # Email one-time code sign-in (S-31). Off by default; production keeps it off until the user has a
    # sending domain (launch TODO, F-10). "console" logs the code and is refused in production.
    email_signin_enabled: bool = False
    email_provider: str = "console"  # console | resend
    email_api_key: str = ""
    email_from: str = ""

    # Proxies in front of the app that append to X-Forwarded-For (Render: 1). 0 = ignore the header.
    trusted_proxy_hops: int = 0

    # Sign in with Apple (S-32). The Services ID is the OAuth client_id and the id_token audience.
    # Apple accepts only https redirect URIs (no localhost): local tests need a tunnel.
    apple_services_id: str = ""
    apple_redirect_uri: str = ""
    # Apple token revocation at account deletion (App Store rule 5.1.1(v)). The server signs an ES256
    # client secret with the Sign in with Apple key (.p8) only for that one call; no Apple token is kept.
    apple_team_id: str = ""
    apple_key_id: str = ""
    apple_private_key: str = ""  # the .p8 PEM text; '\n' escapes are read as line breaks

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


def _redirect_uri_problems(settings: Settings) -> list[str]:
    """OAuth redirect URIs of configured providers must use https in production."""
    if not in_production():
        return []
    pairs = (
        ("GOOGLE_REDIRECT_URI", settings.google_client_id, settings.google_redirect_uri),
        ("APPLE_REDIRECT_URI", settings.apple_services_id, settings.apple_redirect_uri),
    )
    return [f"{name} must use https in production" for name, on, uri in pairs if on and not uri.startswith("https://")]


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
    problems += _redirect_uri_problems(settings)
    apple_keys = (settings.apple_team_id, settings.apple_key_id, settings.apple_private_key)
    if in_production() and settings.apple_services_id and not all(apple_keys):
        problems.append("APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY must be set with APPLE_SERVICES_ID in production")
    if "{{" in settings.app_deep_link_url or "}}" in settings.app_deep_link_url:
        problems.append("APP_DEEP_LINK_URL still holds a {{placeholder}}")
    if settings.email_provider not in ("console", "resend"):
        problems.append("EMAIL_PROVIDER must be console or resend")
    if in_production() and settings.email_signin_enabled:
        if settings.email_provider == "console":
            problems.append("EMAIL_PROVIDER=console logs sign-in codes and is not allowed in production")
        if not settings.email_api_key or not settings.email_from:
            problems.append("EMAIL_API_KEY and EMAIL_FROM must be set when EMAIL_SIGNIN_ENABLED=true in production")
    if problems:
        raise RuntimeError("Unsafe configuration: " + "; ".join(problems))


@lru_cache()
def get_settings() -> Settings:
    """Make and check the settings once, then return the same instance."""
    settings = Settings()
    validate_settings(settings)
    return settings
