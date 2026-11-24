"""Account deletion with Apple re-confirm and token revocation (S-32, user decision 2026-11-23).

A fake Apple token and revoke endpoint (httpx.MockTransport) checks the ES256 client secret and records
each call. No network, no Apple token stored.
"""
import logging
import time
import uuid
from urllib.parse import parse_qs, urlsplit

import httpx
import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.config import get_settings
from app.main import app
from app.models import Identity, LevelProgress, User
from app.routers import auth_apple
from app.services import apple_auth
from app.services.identity import find_or_create_user
from app.services.tokens import create_token
from tests.test_auth_apple import APPLE_KEY, KID, NONCE, SERVICES_ID, id_token, jwks_of
from tests.test_auth_google import db_factory  # noqa: F401 - fixture

TEAM_ID = "TEAM123456"
KEY_ID = "KEY1234567"
P8 = ec.generate_private_key(ec.SECP256R1())
P8_PEM = P8.private_bytes(
    serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
).decode()
APPLE_SUB = "001234.apple-sub-1.0001"
CODE = "fresh-apple-code-123"
REFRESH = "r.apple-refresh-token-xyz"
ACCESS = "a.apple-access-token-xyz"
COOKIE_PATH = "/api/auth"


class FakeApple:
    """Apple's /auth/token and /auth/revoke. `token_reply` and `revoke_status` set the answers."""

    def __init__(self):
        self.calls: list[tuple[str, dict]] = []
        self.token_reply: tuple[int, dict] = (200, {"refresh_token": REFRESH, "access_token": ACCESS})
        self.revoke_status = 200
        self.raise_error: Exception | None = None

    def handler(self, request: httpx.Request) -> httpx.Response:
        if self.raise_error:
            raise self.raise_error
        form = {k: v[0] for k, v in parse_qs(request.content.decode()).items()}
        self.calls.append((str(request.url), form))
        secret = jwt.decode(
            form["client_secret"], P8.public_key(), algorithms=["ES256"], audience="https://appleid.apple.com"
        )
        assert jwt.get_unverified_header(form["client_secret"])["kid"] == KEY_ID
        assert secret["iss"] == TEAM_ID and secret["sub"] == SERVICES_ID == form["client_id"]
        assert secret["exp"] - secret["iat"] <= 600
        if str(request.url) == apple_auth.TOKEN_URL:
            assert form["grant_type"] == "authorization_code"
            assert form["redirect_uri"] == "https://app.example.com/api/auth/apple/callback"
            if form["code"] != CODE:
                return httpx.Response(400, json={"error": "invalid_grant"})
            status, body = self.token_reply
            return httpx.Response(status, json=body)
        if str(request.url) == apple_auth.REVOKE_URL:
            return httpx.Response(self.revoke_status)
        return httpx.Response(404)


@pytest.fixture()
def fake_apple():
    return FakeApple()


@pytest.fixture()
def apple(monkeypatch, fake_apple):
    """Apple sign-in and revocation configured; keys and endpoints are fakes."""
    for name, value in {
        "APPLE_SERVICES_ID": SERVICES_ID,
        "APPLE_REDIRECT_URI": "https://app.example.com/api/auth/apple/callback",
        "APPLE_TEAM_ID": TEAM_ID,
        "APPLE_KEY_ID": KEY_ID,
        "APPLE_PRIVATE_KEY": P8_PEM.replace("\n", "\\n"),  # as one line, the way Render stores it
        "APP_BASE_URL": "https://app.example.com",
        "APP_DEEP_LINK_URL": "com.example.kcb://auth",
    }.items():
        monkeypatch.setenv(name, value)
    get_settings.cache_clear()
    test_client = apple_auth.AppleClient(
        keys_url="https://keys.apple.test/auth/keys", transport=httpx.MockTransport(fake_apple.handler)
    )
    monkeypatch.setattr(test_client.keys, "fetch_data", lambda: jwks_of((KID, APPLE_KEY)))
    monkeypatch.setattr(apple_auth, "client", test_client)
    yield test_client
    get_settings.cache_clear()


@pytest.fixture()
def client(db_factory):  # noqa: F811
    # https, so the client sends the Secure cookies back like a browser does
    return TestClient(app, base_url="https://testserver", follow_redirects=False)


def apple_player(db_factory, subject=APPLE_SUB) -> uuid.UUID:  # noqa: F811
    with db_factory() as db:
        user = find_or_create_user(db, "apple", subject)
        db.add(LevelProgress(user_id=user.id, level_id="w1-l01", best_stars=3))
        db.commit()
        return user.id


def google_player(db_factory) -> uuid.UUID:  # noqa: F811
    with db_factory() as db:
        return find_or_create_user(db, "google", "google-sub-1").id


def auth(user_id) -> dict:
    return {"Authorization": f"Bearer {create_token(user_id)}"}


def start(client, user_id, platform="web"):
    return client.post(
        "/api/me/delete/apple", json={"confirm": "DELETE", "nonce": NONCE, "platform": platform}, headers=auth(user_id)
    )


def reconfirm(client, user_id, platform="web") -> str:
    """Run the start steps; return the state that Apple would post back."""
    response = start(client, user_id, platform)
    assert response.status_code == 200, response.text
    url = urlsplit(response.json()["url"])
    assert f"{url.scheme}://{url.netloc}{url.path}" == "https://app.example.com/api/auth/apple/delete"
    redirect = client.get(f"{url.path}?{url.query}")
    assert redirect.status_code == 302
    query = {k: v[0] for k, v in parse_qs(urlsplit(redirect.headers["location"]).query).items()}
    assert query["nonce"] == NONCE and query["client_id"] == SERVICES_ID
    return query["state"]


def apple_posts(client, state, token=None, code=CODE, **extra):
    form = {"state": state, "code": code, "id_token": token if token is not None else id_token(sub=APPLE_SUB)}
    return client.post("/api/auth/apple/callback", data={**form, **extra})


def user_exists(db_factory, user_id) -> bool:  # noqa: F811
    with db_factory() as db:
        return db.get(User, user_id) is not None


# --- DELETE /api/me for each kind of player ----------------------------------------------------

def test_apple_player_must_reconfirm(client, apple, db_factory):  # noqa: F811
    user_id = apple_player(db_factory)
    response = client.request("DELETE", "/api/me", json={"confirm": "DELETE"}, headers=auth(user_id))
    assert response.status_code == 409
    assert response.json()["detail"] == "apple_reconfirm_required"
    assert user_exists(db_factory, user_id)


def test_player_without_apple_identity_sees_no_change(client, apple, db_factory, fake_apple):  # noqa: F811
    user_id = google_player(db_factory)
    response = client.request("DELETE", "/api/me", json={"confirm": "DELETE"}, headers=auth(user_id))
    assert response.status_code == 204
    assert not user_exists(db_factory, user_id)
    assert fake_apple.calls == []
    assert start(client, google_player(db_factory)).status_code == 409


def test_skipping_the_apple_step_still_deletes(client, apple, db_factory, fake_apple, caplog):  # noqa: F811
    user_id = apple_player(db_factory)
    with caplog.at_level(logging.INFO):
        response = client.request(
            "DELETE", "/api/me", json={"confirm": "DELETE", "appleRevocation": "skipped"}, headers=auth(user_id)
        )
    assert response.status_code == 204
    assert not user_exists(db_factory, user_id)
    assert fake_apple.calls == []
    assert "Apple token not revoked" in caplog.text
    assert str(user_id) not in caplog.text


def test_without_apple_keys_the_server_deletes_at_once(client, apple, db_factory, monkeypatch):  # noqa: F811
    monkeypatch.setenv("APPLE_PRIVATE_KEY", "")
    get_settings.cache_clear()
    user_id = apple_player(db_factory)
    response = client.request("DELETE", "/api/me", json={"confirm": "DELETE"}, headers=auth(user_id))
    assert response.status_code == 204
    assert not user_exists(db_factory, user_id)


def test_start_needs_a_signed_in_player_and_the_confirmation(client, apple, db_factory):  # noqa: F811
    user_id = apple_player(db_factory)
    assert client.post("/api/me/delete/apple", json={"confirm": "DELETE", "nonce": NONCE}).status_code == 401
    bad = client.post("/api/me/delete/apple", json={"confirm": "yes", "nonce": NONCE}, headers=auth(user_id))
    assert bad.status_code == 422
    bad_nonce = client.post("/api/me/delete/apple", json={"confirm": "DELETE", "nonce": "x"}, headers=auth(user_id))
    assert bad_nonce.status_code == 422


# --- the re-confirm round trip ---------------------------------------------------------------------

def test_reconfirm_revokes_the_refresh_token_then_deletes(client, apple, db_factory, fake_apple):  # noqa: F811
    user_id = apple_player(db_factory)
    old_token = auth(user_id)
    state = reconfirm(client, user_id)
    response = apple_posts(client, state)
    assert response.status_code == 303
    assert response.headers["location"] == "https://app.example.com/auth/deleted"
    assert [url for url, _ in fake_apple.calls] == [apple_auth.TOKEN_URL, apple_auth.REVOKE_URL]
    revoke_form = fake_apple.calls[1][1]
    assert revoke_form["token"] == REFRESH and revoke_form["token_type_hint"] == "refresh_token"
    assert not user_exists(db_factory, user_id)
    with db_factory() as db:
        assert db.scalars(select(Identity)).all() == []
        assert db.scalars(select(LevelProgress)).all() == []
    assert client.get("/api/me", headers=old_token).status_code == 401
    cookies = response.headers.get_list("set-cookie")
    assert any(c.startswith(f"{auth_apple.DELETE_COOKIE}=") and "max-age=0" in c.lower() for c in cookies)


def test_reconfirm_revokes_the_access_token_when_no_refresh_token(client, apple, db_factory, fake_apple):  # noqa: F811
    fake_apple.token_reply = (200, {"access_token": ACCESS})
    user_id = apple_player(db_factory)
    apple_posts(client, reconfirm(client, user_id))
    revoke_form = fake_apple.calls[1][1]
    assert revoke_form["token"] == ACCESS and revoke_form["token_type_hint"] == "access_token"
    assert not user_exists(db_factory, user_id)


def test_native_reconfirm_ends_in_the_deep_link(client, apple, db_factory):  # noqa: F811
    user_id = apple_player(db_factory)
    response = apple_posts(client, reconfirm(client, user_id, platform="native"))
    assert response.headers["location"] == "com.example.kcb://auth/deleted"


@pytest.mark.parametrize(
    "setup",
    [
        pytest.param(lambda f: setattr(f, "token_reply", (400, {"error": "invalid_grant"})), id="exchange-refused"),
        pytest.param(lambda f: setattr(f, "token_reply", (200, {})), id="no-token"),
        pytest.param(lambda f: setattr(f, "revoke_status", 503), id="revoke-refused"),
        pytest.param(lambda f: setattr(f, "raise_error", httpx.ConnectTimeout("slow")), id="apple-down"),
    ],
)
def test_failed_revocation_still_deletes_and_logs_no_personal_data(
    client, apple, db_factory, fake_apple, caplog, setup  # noqa: F811
):
    setup(fake_apple)
    user_id = apple_player(db_factory)
    state = reconfirm(client, user_id)
    token = id_token(sub=APPLE_SUB)
    with caplog.at_level(logging.DEBUG):
        response = apple_posts(client, state, token=token)
    assert response.headers["location"] == "https://app.example.com/auth/deleted"
    assert not user_exists(db_factory, user_id)
    assert "Apple token revocation failed" in caplog.text
    for secret in (str(user_id), APPLE_SUB, CODE, REFRESH, ACCESS, token, state, NONCE, P8_PEM[30:60]):
        assert secret not in caplog.text


def test_missing_code_still_deletes(client, apple, db_factory, fake_apple):  # noqa: F811
    user_id = apple_player(db_factory)
    response = apple_posts(client, reconfirm(client, user_id), code="")
    assert response.headers["location"].endswith("/auth/deleted")
    assert fake_apple.calls == []
    assert not user_exists(db_factory, user_id)


def test_bad_private_key_still_deletes(client, apple, db_factory, monkeypatch):  # noqa: F811
    user_id = apple_player(db_factory)
    state = reconfirm(client, user_id)
    monkeypatch.setenv("APPLE_PRIVATE_KEY", "not a key")
    get_settings.cache_clear()
    assert apple_posts(client, state).headers["location"].endswith("/auth/deleted")
    assert not user_exists(db_factory, user_id)


# --- the re-confirm refuses and keeps the account ----------------------------------------------------

def test_another_apple_id_keeps_the_account(client, apple, db_factory, fake_apple):  # noqa: F811
    user_id = apple_player(db_factory)
    apple_player(db_factory, subject="009999.someone-else.0001")
    response = apple_posts(client, reconfirm(client, user_id), token=id_token(sub="009999.someone-else.0001"))
    assert response.headers["location"] == "https://app.example.com/auth/delete-error"
    assert user_exists(db_factory, user_id)
    assert fake_apple.calls == []


@pytest.mark.parametrize(
    ("form", "use_token"),
    [
        pytest.param({"error": "user_cancelled_authorize", "id_token": ""}, False, id="cancelled"),
        pytest.param({"state": "T" * 43}, True, id="state-mismatch"),
        pytest.param({}, False, id="forged-id-token"),
    ],
)
def test_reconfirm_failures_keep_the_account(client, apple, db_factory, fake_apple, form, use_token):  # noqa: F811
    from tests.test_auth_apple import OTHER_KEY

    user_id = apple_player(db_factory)
    state = reconfirm(client, user_id)
    token = id_token(sub=APPLE_SUB) if use_token else id_token(sub=APPLE_SUB, key=OTHER_KEY)
    data = {"state": state, "code": CODE, "id_token": token, **form}
    response = client.post("/api/auth/apple/callback", data=data)
    assert response.headers["location"] == "https://app.example.com/auth/delete-error"
    assert user_exists(db_factory, user_id)
    assert fake_apple.calls == []


@pytest.mark.parametrize(
    "ticket",
    [
        pytest.param("", id="missing"),
        pytest.param("not-a-ticket", id="garbage"),
        pytest.param(
            lambda uid: jwt.encode(
                {"sub": str(uid), "aud": apple_auth.DELETE_TICKET_AUDIENCE, "exp": int(time.time()) - 10,
                 "nonce": NONCE, "platform": "web"},
                get_settings().jwt_secret_key, algorithm="HS256",
            ),
            id="expired",
        ),
        pytest.param(lambda uid: create_token(uid), id="session-token"),
    ],
)
def test_delete_start_refuses_a_bad_ticket(client, apple, db_factory, ticket):  # noqa: F811
    user_id = apple_player(db_factory)
    value = ticket(user_id) if callable(ticket) else ticket
    response = client.get("/api/auth/apple/delete", params={"ticket": value})
    assert response.headers["location"] == "https://app.example.com/auth/delete-error"
    assert all("max-age=0" in c.lower() for c in response.headers.get_list("set-cookie"))  # only clears
    assert user_exists(db_factory, user_id)


def test_ticket_is_not_a_session_token(client, apple, db_factory):  # noqa: F811
    user_id = apple_player(db_factory)
    ticket = apple_auth.create_delete_ticket(user_id, NONCE, "web")
    assert client.get("/api/me", headers={"Authorization": f"Bearer {ticket}"}).status_code == 401


def test_a_later_sign_in_never_deletes(client, apple, db_factory):  # noqa: F811
    """An abandoned deletion re-confirm, then a normal Apple sign-in: the player signs in, nothing is deleted."""
    user_id = apple_player(db_factory)
    reconfirm(client, user_id)
    sign_in = client.get("/api/auth/apple", params={"nonce": NONCE})
    cookies = sign_in.headers.get_list("set-cookie")
    assert any(c.startswith(f"{auth_apple.DELETE_COOKIE}=") and "max-age=0" in c.lower() for c in cookies)
    state = {k: v[0] for k, v in parse_qs(urlsplit(sign_in.headers["location"]).query).items()}["state"]
    client.cookies.delete(auth_apple.DELETE_COOKIE, path=COOKIE_PATH)  # the browser applies max-age=0
    response = apple_posts(client, state)
    assert "/auth/success#token=" in response.headers["location"]
    assert user_exists(db_factory, user_id)


def test_production_needs_the_apple_keys_with_the_services_id(monkeypatch):
    from app.config import Settings, validate_settings

    monkeypatch.setenv("ENVIRONMENT", "production")
    settings = Settings(
        database_url="postgresql://x",
        apple_services_id=SERVICES_ID,
        apple_redirect_uri="https://app.example.com/api/auth/apple/callback",
    )
    with pytest.raises(RuntimeError, match="APPLE_PRIVATE_KEY"):
        validate_settings(settings)
