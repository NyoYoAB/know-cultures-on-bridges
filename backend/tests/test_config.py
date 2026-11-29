"""The settings check refuses an unsafe start."""
import pytest

from app.config import Settings, validate_settings

STRONG_SECRET = "x" * 48


@pytest.fixture(autouse=True)
def local_host(monkeypatch):
    """Each test starts outside production. A test sets RENDER itself when it needs it."""
    monkeypatch.delenv("RENDER", raising=False)
    monkeypatch.delenv("ENVIRONMENT", raising=False)


def make(**overrides) -> Settings:
    values = {"debug": False, "jwt_secret_key": STRONG_SECRET, "identity_pepper": STRONG_SECRET}
    values.update(overrides)
    return Settings(_env_file=None, **values)


def test_safe_settings_pass():
    validate_settings(make())


@pytest.mark.parametrize("secret", ["change-me", "short"])
def test_weak_jwt_secret_is_refused(secret):
    with pytest.raises(RuntimeError, match="JWT_SECRET_KEY"):
        validate_settings(make(jwt_secret_key=secret))


def test_wildcard_cors_is_refused():
    with pytest.raises(RuntimeError, match="CORS_ORIGINS"):
        validate_settings(make(cors_origins="*"))


def test_debug_is_refused_in_production(monkeypatch):
    monkeypatch.setenv("RENDER", "true")
    with pytest.raises(RuntimeError, match="DEBUG"):
        validate_settings(make(debug=True, jwt_secret_key="weak"))


def test_debug_allows_weak_secret_locally():
    validate_settings(make(debug=True, jwt_secret_key="weak"))


@pytest.mark.parametrize("pepper", ["", "short"])
def test_weak_identity_pepper_is_refused(pepper):
    with pytest.raises(RuntimeError, match="IDENTITY_PEPPER"):
        validate_settings(make(identity_pepper=pepper))


def test_all_problems_are_reported_together():
    with pytest.raises(RuntimeError) as err:
        validate_settings(make(jwt_secret_key="", identity_pepper=""))
    assert "JWT_SECRET_KEY" in str(err.value) and "IDENTITY_PEPPER" in str(err.value)


def test_jwt_lasts_thirty_days_by_default():
    assert make().jwt_expiration_hours == 720


def test_production_needs_a_database_url(monkeypatch):
    monkeypatch.setenv("RENDER", "true")
    with pytest.raises(RuntimeError, match="DATABASE_URL"):
        validate_settings(make(database_url=""))
    validate_settings(make(database_url="postgresql://u:p@db/kcb"))
