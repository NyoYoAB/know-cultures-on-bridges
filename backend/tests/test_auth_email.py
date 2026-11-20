"""Email one-time code sign-in (S-31): 202 always, hashed short-lived codes, limits, no address stored."""
import logging
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import sessionmaker

from app.config import get_settings
from app.db import get_db, make_engine
from app.main import app
from app.models import Base, EmailCode, Identity, User
from app.routers import auth_email
from app.services import mailer as mailer_service
from app.services.rate_limit import RateLimiter
from app.services.tokens import verify_token

EMAIL = "Player.One@Example.com"
NORMAL = "player.one@example.com"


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
def mail(monkeypatch, fake_mailer):
    monkeypatch.setenv("EMAIL_SIGNIN_ENABLED", "true")
    get_settings.cache_clear()
    monkeypatch.setattr(mailer_service, "mailer", fake_mailer)
    auth_email.reset_limits()
    yield fake_mailer
    auth_email.reset_limits()


@pytest.fixture()
def client(db_factory):
    return TestClient(app)


def start(client, email=EMAIL):
    return client.post("/api/auth/email/start", json={"email": email})


def verify(client, code, email=EMAIL):
    return client.post("/api/auth/email/verify", json={"email": email, "code": code})


def wrong(code: str) -> str:
    return f"{(int(code) + 1) % 1_000_000:06d}"


def all_rows_text(db_factory) -> str:
    with db_factory() as db:
        parts = []
        for table in Base.metadata.sorted_tables:
            for row in db.execute(select(table)).all():
                parts.append(" ".join(str(v) for v in row))
        return "\n".join(parts).lower()


# --- start ----------------------------------------------------------------------------------------

def test_start_returns_202_and_sends_the_code_only_through_the_mailer(client, mail):
    response = start(client)
    assert response.status_code == 202
    assert mail.last_code() not in response.text  # the code goes only by email
    assert len(mail.sent) == 1
    assert mail.sent[0]["to"] == NORMAL
    assert len(mail.last_code()) == 6 and mail.last_code().isdigit()


def test_start_answers_the_same_for_known_and_new_addresses(client, mail):
    start(client)
    verify(client, mail.last_code())  # make the account
    known = start(client)
    new = start(client, "someone.new@example.com")
    assert known.status_code == new.status_code == 202
    assert known.json() == new.json()


def test_start_still_returns_202_when_the_mailer_fails(client, mail, caplog):
    mail.fail_with = RuntimeError(f"provider refused {NORMAL}")
    with caplog.at_level(logging.ERROR):
        assert start(client).status_code == 202
    assert NORMAL not in caplog.text.lower()
    assert "RuntimeError" in caplog.text


@pytest.mark.parametrize("email", ["", "no-at-sign", "a@b", "two@@example.com", "x" * 250 + "@ex.com"])
def test_start_refuses_a_malformed_address(client, mail, email):
    assert start(client, email).status_code == 422
    assert mail.sent == []


def test_routes_are_off_unless_enabled(client, monkeypatch, fake_mailer):
    monkeypatch.setenv("EMAIL_SIGNIN_ENABLED", "false")
    get_settings.cache_clear()
    monkeypatch.setattr(mailer_service, "mailer", fake_mailer)
    assert start(client).status_code == 403
    assert verify(client, "123456").status_code == 403
    assert fake_mailer.sent == []


# --- codes ----------------------------------------------------------------------------------------

def test_only_hashes_are_stored_and_the_code_expires_in_ten_minutes(client, mail, db_factory):
    before = datetime.now(timezone.utc)
    start(client)
    code = mail.last_code()
    with db_factory() as db:
        row = db.scalars(select(EmailCode)).one()
        expires = row.expires_at if row.expires_at.tzinfo else row.expires_at.replace(tzinfo=timezone.utc)
    assert code not in row.code_hash and len(row.code_hash) == 64
    assert len(row.subject_hash) == 64
    assert timedelta(minutes=9, seconds=55) <= expires - before <= timedelta(minutes=10, seconds=5)
    text = all_rows_text(db_factory)
    assert NORMAL not in text and code not in text.replace(row.code_hash, "").replace(row.subject_hash, "")


def test_right_code_signs_in_once(client, mail):
    start(client)
    code = mail.last_code()
    response = verify(client, code)
    assert response.status_code == 200
    assert verify_token(response.json()["token"]) is not None
    assert verify(client, code).status_code == 400  # one use only


def test_code_is_dead_after_five_wrong_tries(client, mail):
    start(client)
    code = mail.last_code()
    for _ in range(5):
        response = verify(client, wrong(code))
        assert response.status_code == 400
        assert response.json()["detail"] == auth_email.BAD_CODE
    assert verify(client, code).status_code == 400


def test_four_wrong_tries_still_allow_the_right_code(client, mail):
    start(client)
    code = mail.last_code()
    for _ in range(4):
        verify(client, wrong(code))
    assert verify(client, code).status_code == 200


def test_expired_code_fails(client, mail, db_factory):
    start(client)
    code = mail.last_code()
    with db_factory() as db:
        row = db.scalars(select(EmailCode)).one()
        row.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
        db.commit()
    assert verify(client, code).status_code == 400


def test_a_new_code_replaces_the_old_one(client, mail):
    start(client)
    first = mail.last_code()
    start(client)
    second = mail.last_code()
    if first != second:
        assert verify(client, first).status_code == 400
    assert verify(client, second).status_code == 200


@pytest.mark.parametrize("code", ["12345", "1234567", "abcdef", ""])
def test_verify_refuses_a_malformed_code(client, mail, code):
    assert verify(client, code).status_code == 422


# --- users ----------------------------------------------------------------------------------------

def test_same_address_in_any_case_finds_the_same_user(client, mail, db_factory):
    start(client)
    first = verify_token(verify(client, mail.last_code()).json()["token"])
    start(client, "  PLAYER.ONE@example.COM ")
    second = verify_token(verify(client, mail.last_code(), "player.one@EXAMPLE.com").json()["token"])
    assert first == second
    with db_factory() as db:
        assert len(db.scalars(select(User)).all()) == 1
        assert db.scalars(select(Identity)).one().provider == "email"


def test_me_shows_the_providers_and_no_email(client, mail):
    start(client)
    token = verify(client, mail.last_code()).json()["token"]
    response = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    body = response.json()
    assert body["providers"] == ["email"]
    assert body["userId"] == str(verify_token(token))
    assert NORMAL not in response.text.lower()


def test_me_needs_a_token(client):
    assert client.get("/api/me").status_code == 401


def test_address_is_in_neither_database_nor_logs_after_sign_in(client, monkeypatch, db_factory, caplog):
    monkeypatch.setenv("EMAIL_SIGNIN_ENABLED", "true")
    get_settings.cache_clear()
    console = mailer_service.ConsoleMailer()
    monkeypatch.setattr(mailer_service, "mailer", console)
    auth_email.reset_limits()
    with caplog.at_level(logging.DEBUG):
        start(client)
        code = next(r.args[0] for r in caplog.records if "Sign-in code" in r.getMessage())
        assert verify(client, code).status_code == 200
    assert NORMAL not in caplog.text.lower()
    assert NORMAL not in all_rows_text(db_factory)


# --- limits ---------------------------------------------------------------------------------------

def test_fourth_start_for_one_address_in_15_minutes_gets_429(client, mail):
    for _ in range(3):
        assert start(client).status_code == 202
    response = start(client, EMAIL.upper())
    assert response.status_code == 429
    assert 0 < int(response.headers["Retry-After"]) <= 15 * 60
    assert len(mail.sent) == 3


def test_eleventh_start_from_one_ip_in_an_hour_gets_429(client, mail):
    for i in range(10):
        assert start(client, f"player{i}@example.com").status_code == 202
    response = start(client, "player10@example.com")
    assert response.status_code == 429
    assert int(response.headers["Retry-After"]) > 0


def test_rate_limiter_window_slides():
    now = [1000.0]
    limiter = RateLimiter(limit=2, window_seconds=60, clock=lambda: now[0])
    assert limiter.hit("k") == 0 and limiter.hit("k") == 0
    assert limiter.hit("k") == 60
    now[0] += 30
    assert limiter.hit("k") == 30
    now[0] += 31
    assert limiter.hit("k") == 0
    assert limiter.hit("other") == 0


# --- settings -------------------------------------------------------------------------------------

def _production(monkeypatch, **env):
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("DATABASE_URL", "postgresql://u:p@db.example/kcb")
    for key, value in env.items():
        monkeypatch.setenv(key, value)
    get_settings.cache_clear()


def test_production_refuses_the_console_mailer(monkeypatch):
    _production(monkeypatch, EMAIL_SIGNIN_ENABLED="true", EMAIL_PROVIDER="console")
    with pytest.raises(RuntimeError, match="console"):
        get_settings()


def test_production_needs_key_and_sender_when_enabled(monkeypatch):
    _production(monkeypatch, EMAIL_SIGNIN_ENABLED="true", EMAIL_PROVIDER="resend")
    with pytest.raises(RuntimeError, match="EMAIL_API_KEY and EMAIL_FROM"):
        get_settings()


def test_production_starts_with_email_sign_in_off(monkeypatch):
    _production(monkeypatch, EMAIL_SIGNIN_ENABLED="false")
    assert get_settings().email_signin_enabled is False


def test_unknown_provider_is_refused(monkeypatch):
    monkeypatch.setenv("EMAIL_PROVIDER", "carrier-pigeon")
    get_settings.cache_clear()
    with pytest.raises(RuntimeError, match="EMAIL_PROVIDER"):
        get_settings()


# --- review fixes (test on #84) -------------------------------------------------------------------

def test_spoofed_forwarded_for_does_not_bypass_the_ip_limit(client, mail, monkeypatch):
    """Behind one proxy, only the last X-Forwarded-For entry counts; the client writes the start."""
    monkeypatch.setenv("TRUSTED_PROXY_HOPS", "1")
    get_settings.cache_clear()
    codes = []
    for i in range(14):
        headers = {"X-Forwarded-For": f"10.0.0.{i}, 198.51.100.7"}  # spoofed first, proxy-added last
        codes.append(client.post("/api/auth/email/start", json={"email": f"p{i}@example.com"}, headers=headers).status_code)
    assert codes[:10] == [202] * 10
    assert set(codes[10:]) == {429}


def test_real_clients_behind_the_proxy_have_separate_limits(client, mail, monkeypatch):
    monkeypatch.setenv("TRUSTED_PROXY_HOPS", "1")
    get_settings.cache_clear()
    for i in range(10):
        start_ok = client.post("/api/auth/email/start", json={"email": f"a{i}@example.com"}, headers={"X-Forwarded-For": "198.51.100.7"})
        assert start_ok.status_code == 202
    other = client.post("/api/auth/email/start", json={"email": "b@example.com"}, headers={"X-Forwarded-For": "203.0.113.5"})
    assert other.status_code == 202


def test_forwarded_for_is_ignored_without_trusted_proxies(client, mail):
    for i in range(10):
        client.post("/api/auth/email/start", json={"email": f"c{i}@example.com"}, headers={"X-Forwarded-For": f"10.1.0.{i}"})
    response = client.post("/api/auth/email/start", json={"email": "c10@example.com"}, headers={"X-Forwarded-For": "10.1.0.99"})
    assert response.status_code == 429


def test_rate_limiter_frees_keys_whose_hits_have_expired():
    now = [0.0]
    limiter = RateLimiter(limit=3, window_seconds=60, clock=lambda: now[0])
    for i in range(60_000):
        limiter.hit(f"key-{i}")
    assert len(limiter) == 60_000
    now[0] += 61
    limiter.hit("fresh")
    assert len(limiter) == 1


@pytest.mark.parametrize("code", ["١٢٣٤٥٦", "１２３４５６"])
def test_verify_refuses_non_ascii_digits(client, mail, code):
    assert verify(client, code).status_code == 422
