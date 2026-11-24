"""Sign in with Apple (S-32): state, nonce, id_token signature and claims, cached keys, identity HMAC.

The tests sign id_tokens with their own RSA key and serve it as Apple's key set (no network).
"""
import hashlib
import hmac
import json
import logging
import time
import uuid
from urllib.parse import parse_qs, urlsplit

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.config import get_settings
from app.main import app
from app.models import Identity
from app.routers import auth_apple
from app.services import apple_auth
from app.services.identity import subject_hash
from app.services.tokens import verify_token
from tests.test_auth_google import db_factory  # noqa: F401 - fixture

SERVICES_ID = "com.example.kcb.web"
NONCE = "0f8e2c1a-6b7d-4c3e-9a10-2b3c4d5e6f70"
STATE = "S" * 43
COOKIE_PATH = "/api/auth"
KID = "test-key-1"


def _rsa_key():
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)


APPLE_KEY = _rsa_key()
OTHER_KEY = _rsa_key()


def jwks_of(*pairs) -> dict:
    keys = []
    for kid, key in pairs:
        jwk = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()))
        keys.append({**jwk, "kid": kid, "alg": "RS256", "use": "sig"})
    return {"keys": keys}


def id_token(key=APPLE_KEY, kid=KID, **over) -> str:
    now = int(time.time())
    claims = {
        "iss": "https://appleid.apple.com",
        "aud": SERVICES_ID,
        "iat": now,
        "exp": now + 600,
        "sub": "001234.apple-sub-1.0001",
        "nonce": NONCE,
        **over,
    }
    claims = {k: v for k, v in claims.items() if v is not None}
    return jwt.encode(claims, key, algorithm="RS256", headers={"kid": kid})


@pytest.fixture()
def apple(monkeypatch):
    """Apple configured; a fresh client whose key set comes from the test, with a fetch counter."""
    monkeypatch.setenv("APPLE_SERVICES_ID", SERVICES_ID)
    monkeypatch.setenv("APPLE_REDIRECT_URI", "https://app.example.com/api/auth/apple/callback")
    monkeypatch.setenv("APP_BASE_URL", "https://app.example.com")
    monkeypatch.setenv("APP_DEEP_LINK_URL", "com.example.kcb://auth")
    get_settings.cache_clear()
    test_client = apple_auth.AppleClient(keys_url="https://keys.apple.test/auth/keys")
    test_client.fetches = 0
    test_client.jwks = jwks_of((KID, APPLE_KEY))

    def fetch_data():
        test_client.fetches += 1
        return test_client.jwks

    monkeypatch.setattr(test_client.keys, "fetch_data", fetch_data)
    monkeypatch.setattr(apple_auth, "client", test_client)
    return test_client


@pytest.fixture()
def client(db_factory):  # noqa: F811
    return TestClient(app, follow_redirects=False)


def set_cookies(client, state=STATE, nonce=NONCE, platform="web"):
    for name, value in (
        (auth_apple.STATE_COOKIE, state),
        (auth_apple.NONCE_COOKIE, nonce),
        (auth_apple.PLATFORM_COOKIE, platform),
    ):
        client.cookies.set(name, value, path=COOKIE_PATH)


def callback(client, token=None, state=STATE, **extra):
    form = {"state": state, "code": "c0de-not-used", "id_token": token if token is not None else id_token()}
    return client.post("/api/auth/apple/callback", data={**form, **extra})


def fragment(location: str) -> dict:
    return {k: v[0] for k, v in parse_qs(urlsplit(location).fragment).items()}


def assert_error_page(response, base="https://app.example.com/auth"):
    assert response.status_code == 303
    assert response.headers["location"] == f"{base}/error"  # fixed text, nothing from the request


# --- start ----------------------------------------------------------------------------------------

def test_start_sets_cross_site_cookies_and_asks_apple_for_form_post(client, apple):
    response = client.get("/api/auth/apple", params={"nonce": NONCE})
    assert response.status_code == 302
    location = urlsplit(response.headers["location"])
    assert f"{location.scheme}://{location.netloc}{location.path}" == apple_auth.AUTH_URL
    query = {k: v[0] for k, v in parse_qs(location.query).items()}
    assert query["response_mode"] == "form_post"
    assert query["response_type"] == "code id_token"
    assert query["client_id"] == SERVICES_ID
    assert query["nonce"] == NONCE
    assert "scope" not in query  # no name, no email
    cookies = response.headers.get_list("set-cookie")
    state_cookie = next(c for c in cookies if c.startswith(f"{auth_apple.STATE_COOKIE}="))
    assert f"={query['state']};" in state_cookie
    assert len(cookies) == 4  # state, nonce, platform, and the cleared deletion ticket
    for cookie in cookies:
        lowered = cookie.lower()
        assert "httponly" in lowered and "secure" in lowered and "samesite=none" in lowered
        assert "path=/api/auth" in lowered


@pytest.mark.parametrize("nonce", ["", "short", "x" * 65, "bad nonce with spaces!!"])
def test_start_refuses_a_bad_nonce(client, apple, nonce):
    assert_error_page(client.get("/api/auth/apple", params={"nonce": nonce}))


def test_start_without_apple_settings_goes_to_error_page(client, monkeypatch):
    monkeypatch.setenv("APP_BASE_URL", "https://app.example.com")
    get_settings.cache_clear()
    assert_error_page(client.get("/api/auth/apple", params={"nonce": NONCE}))


def test_native_start_hops_to_the_callback_origin(client, apple):
    response = client.get("/api/auth/apple", params={"nonce": NONCE, "platform": "native"})
    assert response.status_code == 302
    assert response.headers["location"].startswith("https://app.example.com/api/auth/apple?")
    assert "set-cookie" not in response.headers


# --- callback: success ----------------------------------------------------------------------------

def test_success_returns_token_and_stores_only_the_hmac(client, apple, db_factory):  # noqa: F811
    set_cookies(client)
    response = callback(client)
    assert response.status_code == 303
    location = response.headers["location"]
    assert location.startswith("https://app.example.com/auth/success#")
    params = fragment(location)
    assert params["nonce"] == NONCE
    user_id = verify_token(params["token"])
    assert isinstance(user_id, uuid.UUID)

    pepper = get_settings().identity_pepper.encode()
    expected = hmac.new(pepper, b"apple:001234.apple-sub-1.0001", hashlib.sha256).hexdigest()
    with db_factory() as db:
        identity = db.scalars(select(Identity)).one()
        assert identity.user_id == user_id
        assert identity.provider == "apple"
        assert identity.subject_hash == expected == subject_hash("apple", "001234.apple-sub-1.0001")
        stored = " ".join(str(getattr(identity, c.key)) for c in Identity.__table__.columns)
        assert "apple-sub-1" not in stored


def test_success_clears_the_login_cookies(client, apple):
    set_cookies(client)
    cookies = callback(client).headers.get_list("set-cookie")
    for name in (auth_apple.STATE_COOKIE, auth_apple.NONCE_COOKIE, auth_apple.PLATFORM_COOKIE):
        assert any(c.startswith(f"{name}=") and "max-age=0" in c.lower() for c in cookies), name


def test_same_apple_account_twice_finds_the_same_user(client, apple):
    set_cookies(client)
    first = verify_token(fragment(callback(client).headers["location"])["token"])
    set_cookies(client)
    second = verify_token(fragment(callback(client).headers["location"])["token"])
    assert first == second


def test_hidden_email_and_user_field_are_ignored(client, apple, db_factory):  # noqa: F811
    set_cookies(client)
    token = id_token(email="abc@privaterelay.appleid.com", is_private_email="true")
    response = callback(client, token=token, user='{"email":"abc@privaterelay.appleid.com"}')
    assert response.status_code == 303 and "/success#" in response.headers["location"]
    with db_factory() as db:
        stored = " ".join(str(v) for row in db.execute(select(Identity)).all() for v in row)
        assert "privaterelay" not in stored


def test_native_sign_in_ends_in_the_deep_link(client, apple):
    set_cookies(client, platform="native")
    assert callback(client).headers["location"].startswith("com.example.kcb://auth/success#token=")


def test_keys_are_fetched_once_and_cached(client, apple):
    for _ in range(3):
        set_cookies(client)
        assert "/success#" in callback(client).headers["location"]
    assert apple.fetches == 1


def test_a_new_apple_key_is_fetched_when_the_kid_is_unknown(client, apple):
    set_cookies(client)
    callback(client)
    apple.jwks = jwks_of((KID, APPLE_KEY), ("rotated", OTHER_KEY))
    set_cookies(client)
    response = callback(client, token=id_token(key=OTHER_KEY, kid="rotated"))
    assert "/success#" in response.headers["location"]
    assert apple.fetches == 2


# --- callback: failures ---------------------------------------------------------------------------

@pytest.mark.parametrize(
    "token",
    [
        pytest.param(lambda: id_token(key=OTHER_KEY), id="forged-signature"),
        pytest.param(lambda: id_token(exp=int(time.time()) - 3600), id="expired"),
        pytest.param(lambda: id_token(aud="com.other.app"), id="other-audience"),
        pytest.param(lambda: id_token(iss="https://evil.example"), id="other-issuer"),
        pytest.param(lambda: id_token(nonce="ffffffff-6b7d-4c3e-9a10-2b3c4d5e6f70"), id="other-nonce"),
        pytest.param(lambda: id_token(nonce=None), id="no-nonce"),
        pytest.param(lambda: id_token(sub=""), id="empty-subject"),
        pytest.param(lambda: id_token(kid="unknown-kid"), id="unknown-kid"),
        pytest.param(lambda: "not-a-jwt", id="garbage"),
        pytest.param(
            lambda: jwt.encode({"sub": "x", "nonce": NONCE, "aud": SERVICES_ID}, "k" * 32, algorithm="HS256"),
            id="hs256",
        ),
    ],
)
def test_bad_id_token_fails_with_fixed_text(client, apple, db_factory, token):  # noqa: F811
    set_cookies(client)
    assert_error_page(callback(client, token=token()))
    with db_factory() as db:
        assert db.scalars(select(Identity)).all() == []


@pytest.mark.parametrize(
    ("cookie_state", "form_state"), [(STATE, "T" * 43), (None, STATE), (STATE, ""), (STATE, "short")]
)
def test_state_mismatch_fails(client, apple, cookie_state, form_state):
    set_cookies(client)
    if cookie_state is None:
        client.cookies.delete(auth_apple.STATE_COOKIE, path=COOKIE_PATH)
    assert_error_page(callback(client, state=form_state))


def test_missing_nonce_cookie_fails(client, apple):
    set_cookies(client, nonce="bad")
    assert_error_page(callback(client))


def test_user_cancel_fails(client, apple):
    set_cookies(client)
    assert_error_page(callback(client, token="", error="user_cancelled_authorize"))


def test_key_fetch_failure_fails_closed(client, apple, monkeypatch):
    def broken():
        raise jwt.PyJWKClientConnectionError("down")

    monkeypatch.setattr(apple.keys, "fetch_data", broken)
    set_cookies(client)
    assert_error_page(callback(client))


def test_oversized_id_token_is_refused(client, apple):
    set_cookies(client)
    assert callback(client, token="x" * 9000).status_code == 422


def test_failure_logs_no_token_state_or_nonce(client, apple, caplog):
    forged = id_token(key=OTHER_KEY)
    set_cookies(client)
    with caplog.at_level(logging.DEBUG):
        callback(client, token=forged)
    text = caplog.text
    assert "Apple sign-in failed" in text
    for secret in (forged, STATE, NONCE, "c0de-not-used"):
        assert secret not in text


def test_apple_routes_share_the_sign_in_rate_limit(client, apple):
    for _ in range(30):
        client.get("/api/auth/apple", params={"nonce": NONCE})
    response = callback(client)
    assert response.status_code == 429
    assert "retry-after" in response.headers


def test_production_refuses_an_http_redirect_uri(monkeypatch):
    from app.config import Settings, validate_settings

    monkeypatch.setenv("ENVIRONMENT", "production")
    settings = Settings(
        database_url="postgresql://x",
        apple_services_id=SERVICES_ID,
        apple_redirect_uri="http://app.example.com/api/auth/apple/callback",
    )
    with pytest.raises(RuntimeError, match="APPLE_REDIRECT_URI"):
        validate_settings(settings)
