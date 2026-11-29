"""Shared test setup. pytest loads this file before it imports any test module.

Rule: the environment is set BEFORE `app.main` is imported. `app.main` calls
get_settings() at import, and that call runs validate_settings().
"""
import os
import socket

# Set (not setdefault): a value in the shell or in backend/.env must never reach a test.
# An empty value for a service key stops a key in a local .env from reaching a real service.
os.environ.update(
    JWT_SECRET_KEY="test-secret-that-is-long-enough-for-hs256",
    IDENTITY_PEPPER="test-pepper-that-is-long-enough-for-hmac-sha256",
    DEBUG="false",
    DATABASE_URL="",
    CORS_ORIGINS="https://app.example.com",
    # One empty entry for each key of an external service. Stories S-30 to S-32 add theirs here.
    GOOGLE_CLIENT_ID="",
    GOOGLE_CLIENT_SECRET="",
    APPLE_SERVICES_ID="",
    APPLE_REDIRECT_URI="",
    EMAIL_API_KEY="",
)

import pytest  # noqa: E402  (after the environment is set)
from fastapi.testclient import TestClient  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.main import app  # noqa: E402

from tests.fakes import FakeApple, FakeGoogle, FakeMailer  # noqa: E402


@pytest.fixture(autouse=True)
def isolated_settings(monkeypatch):
    """Each test starts outside production, with fresh settings.

    A test that needs production sets RENDER or ENVIRONMENT itself with monkeypatch.
    get_settings() is cached, so the cache is cleared before and after each test.
    """
    monkeypatch.delenv("RENDER", raising=False)
    monkeypatch.delenv("ENVIRONMENT", raising=False)
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


@pytest.fixture(autouse=True)
def no_network(monkeypatch):
    """A test that reaches a real host fails at once, with a clear message.

    Loopback stays open: the event loop on Windows uses it for its own wake-up socket.
    """
    real_connect = socket.socket.connect

    def guarded(self, address):
        host = address[0] if isinstance(address, tuple) else None
        if host is not None and host not in ("127.0.0.1", "::1", "localhost"):
            raise RuntimeError(f"A test tried to reach the network: {address!r}. Replace it with a fake.")
        return real_connect(self, address)

    monkeypatch.setattr(socket.socket, "connect", guarded)


@pytest.fixture
def client():
    """A TestClient for the real app. Use `with` only when a test needs the lifespan."""
    return TestClient(app)


@pytest.fixture
def fake_google():
    return FakeGoogle()


@pytest.fixture
def fake_apple():
    return FakeApple()


@pytest.fixture
def fake_mailer():
    return FakeMailer()


@pytest.fixture(autouse=True)
def fresh_signin_limits():
    """The sign-in rate limiters live for the whole process. Each test starts with empty counters."""
    from app.routers import auth_email, auth_google

    auth_google.signin_per_ip.reset()
    auth_email.reset_limits()
    yield
    auth_google.signin_per_ip.reset()
    auth_email.reset_limits()
