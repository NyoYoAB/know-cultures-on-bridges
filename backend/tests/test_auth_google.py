"""Google sign-in (S-30): state and nonce checks, identity HMAC, same user twice, native return."""
import hashlib
import hmac
import logging
import uuid
from urllib.parse import parse_qs, urlsplit

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import sessionmaker

from app.config import get_settings
from app.db import get_db, make_engine
from app.main import app
from app.models import Base, Identity, User
from app.routers import auth_google
from app.services import google_auth
from app.services.identity import subject_hash
from app.services.tokens import verify_token

NONCE = "0f8e2c1a-6b7d-4c3e-9a10-2b3c4d5e6f70"
STATE = "state-value-from-the-start-route"
COOKIE_PATH = "/api/auth"


@pytest.fixture()
def db_factory():
    engine = make_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)

    def override():
        db = factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override
    yield factory
    app.dependency_overrides.pop(get_db, None)
    engine.dispose()


@pytest.fixture()
def configured(monkeypatch, fake_google):
    """Google keys set, the real client replaced by the fake."""
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "client-id.apps.example")
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET", "client-secret-value")
    monkeypatch.setenv("APP_BASE_URL", "https://app.example.com")
    monkeypatch.setenv("APP_DEEP_LINK_URL", "com.example.kcb://auth")
    get_settings.cache_clear()
    monkeypatch.setattr(google_auth, "client", fake_google)
    return fake_google


@pytest.fixture()
def client(db_factory):
    return TestClient(app, follow_redirects=False)


def start_cookies(client: TestClient, platform: str = "web", state: str = STATE, nonce: str = NONCE):
    for name, value in (
        (auth_google.STATE_COOKIE, state),
        (auth_google.NONCE_COOKIE, nonce),
        (auth_google.PLATFORM_COOKIE, platform),
    ):
        client.cookies.set(name, value, path=COOKIE_PATH)


def sign_in(client: TestClient, platform: str = "web"):
    start_cookies(client, platform)
    return client.get("/api/auth/google/callback", params={"code": "good-code", "state": STATE})


def fragment(location: str) -> dict:
    return {k: v[0] for k, v in parse_qs(urlsplit(location).fragment).items()}


def assert_error_page(response, base="https://app.example.com/auth"):
    assert response.status_code == 302
    # Fixed text only: the error page gets no message from the request.
    assert response.headers["location"] == f"{base}/error"


# --- start --------------------------------------------------------------------------------------

def test_start_sets_httponly_cookies_and_goes_to_google(client, configured):
    response = client.get("/api/auth/google", params={"nonce": NONCE})
    assert response.status_code == 302
    location = response.headers["location"]
    assert location.startswith("https://accounts.google.test/auth?")
    state = parse_qs(urlsplit(location).query)["state"][0]
    cookies = response.headers.get_list("set-cookie")
    state_cookie = next(c for c in cookies if c.startswith(f"{auth_google.STATE_COOKIE}="))
    assert f"{auth_google.STATE_COOKIE}={state}" in state_cookie
    for cookie in cookies:
        lowered = cookie.lower()
        assert "httponly" in lowered and "path=/api/auth" in lowered and "samesite=lax" in lowered
        assert "secure" in lowered and "max-age=600" in lowered


def test_real_client_asks_only_for_openid(monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "client-id.apps.example")
    get_settings.cache_clear()
    query = parse_qs(urlsplit(google_auth.GoogleClient().authorization_url("s", "n")).query)
    assert query["scope"] == ["openid"]
    assert query["state"] == ["s"] and query["nonce"] == ["n"]
    assert query["redirect_uri"] == ["http://localhost:8000/api/auth/google/callback"]


@pytest.mark.parametrize("nonce", ["", "short", "a" * 65, "bad nonce with spaces!!", "<script>alert(1)</script>"])
def test_start_refuses_a_bad_nonce(client, configured, nonce):
    response = client.get("/api/auth/google", params={"nonce": nonce})
    assert_error_page(response)
    assert not any("Max-Age=600" in c for c in response.headers.get_list("set-cookie"))
    assert configured.calls == []


def test_start_without_google_keys_goes_to_error_page(client, monkeypatch):
    monkeypatch.setenv("APP_BASE_URL", "https://app.example.com")
    get_settings.cache_clear()
    assert_error_page(client.get("/api/auth/google", params={"nonce": NONCE}))


# --- callback: state and nonce ------------------------------------------------------------------

@pytest.mark.parametrize(
    "cookie_state,query_state",
    [(STATE, "another-state"), (STATE, "é"), (STATE, STATE + "x"), (STATE, "")],
)
def test_callback_with_bad_state_fails_with_fixed_text(client, configured, db_factory, cookie_state, query_state):
    start_cookies(client, state=cookie_state)
    response = client.get("/api/auth/google/callback", params={"code": "good-code", "state": query_state})
    assert_error_page(response)
    assert configured.calls == []  # Google is not asked when the state is wrong
    with db_factory() as db:
        assert db.scalars(select(User)).first() is None


def test_callback_without_state_cookie_fails(client, configured):
    client.cookies.set(auth_google.NONCE_COOKIE, NONCE, path=COOKIE_PATH)
    response = client.get("/api/auth/google/callback", params={"code": "good-code", "state": STATE})
    assert_error_page(response)


def test_callback_without_code_fails(client, configured):
    start_cookies(client)
    assert_error_page(client.get("/api/auth/google/callback", params={"state": STATE}))


@pytest.mark.parametrize("nonce", ["", "short", "<bad>"])
def test_callback_with_bad_nonce_cookie_fails(client, configured, nonce):
    start_cookies(client, nonce=nonce)
    response = client.get("/api/auth/google/callback", params={"code": "good-code", "state": STATE})
    assert_error_page(response)


def test_callback_with_a_refused_code_fails_and_logs_no_code(client, configured, caplog):
    start_cookies(client)
    with caplog.at_level(logging.WARNING):
        response = client.get("/api/auth/google/callback", params={"code": "secret-bad-code", "state": STATE})
    assert_error_page(response)
    assert "secret-bad-code" not in caplog.text
    assert "ValueError" in caplog.text


def test_callback_clears_login_cookies(client, configured, db_factory):
    response = sign_in(client)
    cleared = [c for c in response.headers.get_list("set-cookie") if "Max-Age=0" in c or "expires=" in c.lower()]
    names = {c.split("=", 1)[0] for c in cleared}
    assert {auth_google.STATE_COOKIE, auth_google.NONCE_COOKIE, auth_google.PLATFORM_COOKIE} <= names


# --- callback: success --------------------------------------------------------------------------

def test_success_returns_token_in_fragment_and_stores_only_the_hmac(client, configured, db_factory):
    response = sign_in(client)
    assert response.status_code == 302
    location = response.headers["location"]
    assert location.startswith("https://app.example.com/auth/success#")
    assert "?" not in location  # the token is never in the query string
    params = fragment(location)
    assert params["nonce"] == NONCE
    user_id = verify_token(params["token"])
    assert isinstance(user_id, uuid.UUID)

    pepper = get_settings().identity_pepper.encode()
    expected = hmac.new(pepper, b"google:google-sub-1", hashlib.sha256).hexdigest()
    with db_factory() as db:
        identities = db.scalars(select(Identity)).all()
        assert len(identities) == 1
        identity = identities[0]
        assert identity.user_id == user_id
        assert identity.provider == "google"
        assert identity.subject_hash == expected == subject_hash("google", "google-sub-1")
        stored = " ".join(str(getattr(identity, c.key)) for c in Identity.__table__.columns)
        assert "google-sub-1" not in stored
        assert "player@example.com" not in stored


def test_same_google_account_twice_finds_the_same_user(client, configured, db_factory):
    first = verify_token(fragment(sign_in(client).headers["location"])["token"])
    second = verify_token(fragment(sign_in(client).headers["location"])["token"])
    assert first == second
    with db_factory() as db:
        assert len(db.scalars(select(User)).all()) == 1
        assert len(db.scalars(select(Identity)).all()) == 1


def test_another_google_account_gets_another_user(client, configured, db_factory):
    first = verify_token(fragment(sign_in(client).headers["location"])["token"])
    configured.subject = "google-sub-2"
    second = verify_token(fragment(sign_in(client).headers["location"])["token"])
    assert first != second


def test_token_from_sign_in_opens_the_progress_api(client, configured, db_factory):
    token = fragment(sign_in(client).headers["location"])["token"]
    response = client.get("/api/progress", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200


# --- native apps --------------------------------------------------------------------------------

def test_native_sign_in_ends_in_the_deep_link(client, configured, db_factory):
    response = sign_in(client, platform="native")
    location = response.headers["location"]
    assert location.startswith("com.example.kcb://auth/success#")
    assert verify_token(fragment(location)["token"]) is not None


def test_native_failure_ends_in_the_deep_link_error(client, configured):
    start_cookies(client, platform="native")
    response = client.get("/api/auth/google/callback", params={"code": "good-code", "state": "wrong"})
    assert_error_page(response, base="com.example.kcb://auth")


def test_native_start_hops_to_the_callback_origin(client, configured, monkeypatch):
    monkeypatch.setenv("GOOGLE_REDIRECT_URI", "https://app.example.com/api/auth/google/callback")
    get_settings.cache_clear()
    response = client.get("/api/auth/google", params={"nonce": NONCE, "platform": "native"})
    assert response.status_code == 302
    location = urlsplit(response.headers["location"])
    assert f"{location.scheme}://{location.netloc}{location.path}" == "https://app.example.com/api/auth/google"
    assert parse_qs(location.query) == {"nonce": [NONCE], "platform": ["native"], "hop": ["true"]}
    assert response.headers.get_list("set-cookie") == []  # cookies are set only on the callback origin


def test_native_start_without_deep_link_setting_fails(client, configured, monkeypatch):
    monkeypatch.setenv("APP_DEEP_LINK_URL", "")
    get_settings.cache_clear()
    response = client.get("/api/auth/google", params={"nonce": NONCE, "platform": "native"})
    assert_error_page(response)


# --- settings -----------------------------------------------------------------------------------

def test_production_refuses_an_http_redirect_uri(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("DATABASE_URL", "postgresql://u:p@db.example/kcb")
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "client-id.apps.example")
    monkeypatch.setenv("GOOGLE_REDIRECT_URI", "http://app.example.com/api/auth/google/callback")
    get_settings.cache_clear()
    with pytest.raises(RuntimeError, match="GOOGLE_REDIRECT_URI"):
        get_settings()


def test_placeholder_in_deep_link_is_refused(monkeypatch):
    monkeypatch.setenv("APP_DEEP_LINK_URL", "{{DEEP_LINK_SCHEME}}://auth")
    get_settings.cache_clear()
    with pytest.raises(RuntimeError, match="APP_DEEP_LINK_URL"):
        get_settings()
