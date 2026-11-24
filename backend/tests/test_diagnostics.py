"""Opt-in diagnostics (S-34, ADR-0008, NFR-03, NFR-08)."""
import os
from datetime import datetime, timedelta, timezone

import pytest

os.environ.setdefault("JWT_SECRET_KEY", "t" * 48)
os.environ.setdefault("IDENTITY_PEPPER", "p" * 48)

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import inspect, select  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

from app.db import get_db, make_engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Base, ClientError, EventCount  # noqa: E402
from app.routers import diagnostics as router  # noqa: E402
from app.services import diagnostics  # noqa: E402

JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijk"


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
    router.reset_limits()
    diagnostics.reset_purge_clock()
    yield factory
    app.dependency_overrides.pop(get_db, None)
    router.reset_limits()
    engine.dispose()


@pytest.fixture()
def client(db_factory):
    return TestClient(app)


def counts(db_factory) -> dict:
    with db_factory() as db:
        return {(r.name, r.level_id): r.count for r in db.scalars(select(EventCount))}


def error_body(**over) -> dict:
    return {"message": "TypeError: x is undefined", "stack": "at play (level.js:10)", "appVersion": "1.0.0", "platform": "web", **over}


# --- events ---------------------------------------------------------------------------------

def test_events_become_daily_counts_by_name_and_level(client, db_factory):
    body = {"events": [
        {"name": "level_start", "levelId": "w1-l01"},
        {"name": "level_start", "levelId": "w1-l01"},
        {"name": "level_complete", "levelId": "w1-l01"},
        {"name": "tutorial_done"},
    ]}
    assert client.post("/api/diagnostics/events", json=body).status_code == 204
    assert client.post("/api/diagnostics/events", json={"events": [{"name": "level_start", "levelId": "w1-l01"}]}).status_code == 204
    assert counts(db_factory) == {("level_start", "w1-l01"): 3, ("level_complete", "w1-l01"): 1, ("tutorial_done", ""): 1}
    with db_factory() as db:
        assert {r.day for r in db.scalars(select(EventCount))} == {datetime.now(timezone.utc).date()}


@pytest.mark.parametrize("body", [
    {"events": [{"name": "page_view"}]},
    {"events": [{"name": "level_start", "levelId": "../etc"}]},
    {"events": [{"name": "level_start", "userId": "u1"}]},
    {"events": [{"name": "level_start"}], "deviceId": "d1"},
    {"events": []},
    {"events": [{"name": "hint_used"}] * 51},
])
def test_unknown_names_extra_fields_and_bad_sizes_return_422(client, db_factory, body):
    assert client.post("/api/diagnostics/events", json=body).status_code == 422
    assert counts(db_factory) == {}


# --- errors ---------------------------------------------------------------------------------

def test_error_reports_are_scrubbed_and_truncated(client, db_factory):
    body = error_body(
        message=f"Failed https://api.example.com/x?token=abc for a@b.com at 10.1.2.3 with Bearer {JWT}",
        stack="x" * 20 + " " + ("frame\n" * 1000),
    )
    assert client.post("/api/diagnostics/errors", json=body).status_code == 204
    with db_factory() as db:
        row = db.scalars(select(ClientError)).one()
    assert "token=abc" not in row.message and "https://api.example.com/x" in row.message
    assert "a@b.com" not in row.message and "10.1.2.3" not in row.message and JWT not in row.message
    assert len(row.message) <= diagnostics.MAX_MESSAGE
    assert len(row.stack) <= diagnostics.MAX_STACK


@pytest.mark.parametrize("over", [{"platform": "windows"}, {"appVersion": "1.0 <script>"}, {"message": ""}, {"ip": "1.2.3.4"}])
def test_bad_error_reports_return_422(client, db_factory, over):
    assert client.post("/api/diagnostics/errors", json=error_body(**over)).status_code == 422


def test_cleanup_job_removes_errors_after_30_days_and_counts_after_13_months(db_factory):
    now = datetime.now(timezone.utc)
    with db_factory() as db:
        db.add_all([
            ClientError(created_at=now - timedelta(days=31), app_version="1", platform="web", message="old", stack=""),
            ClientError(created_at=now - timedelta(days=29), app_version="1", platform="web", message="new", stack=""),
            EventCount(day=(now - timedelta(days=400)).date(), name="level_start", level_id="w1-l01", count=1),
            EventCount(day=(now - timedelta(days=300)).date(), name="level_start", level_id="w1-l01", count=1),
        ])
        db.commit()
        assert diagnostics.purge_expired(db, now) == {"client_errors": 1, "event_counts": 1}
        assert [r.message for r in db.scalars(select(ClientError))] == ["new"]


def test_the_error_route_runs_the_cleanup_at_most_once_an_hour(client, db_factory):
    old = datetime.now(timezone.utc) - timedelta(days=40)
    with db_factory() as db:
        db.add(ClientError(created_at=old, app_version="1", platform="web", message="old", stack=""))
        db.commit()
    client.post("/api/diagnostics/errors", json=error_body())
    with db_factory() as db:
        assert [r.message for r in db.scalars(select(ClientError))] == [error_body()["message"]]
        db.add(ClientError(created_at=old, app_version="1", platform="web", message="old again", stack=""))
        db.commit()
    client.post("/api/diagnostics/errors", json=error_body())
    with db_factory() as db:
        assert "old again" in [r.message for r in db.scalars(select(ClientError))]  # not yet: once an hour


# --- rate limits and data minimisation ------------------------------------------------------

def test_events_are_rate_limited_per_ip(client, db_factory):
    one = {"events": [{"name": "hint_used", "levelId": "w1-l02"}]}
    codes = [client.post("/api/diagnostics/events", json=one).status_code for _ in range(61)]
    assert codes[:60] == [204] * 60 and codes[60] == 429


def test_errors_are_rate_limited_per_ip(client, db_factory):
    codes = [client.post("/api/diagnostics/errors", json=error_body()).status_code for _ in range(21)]
    assert codes[:20] == [204] * 20 and codes[20] == 429
    response = client.post("/api/diagnostics/errors", json=error_body())
    assert int(response.headers["Retry-After"]) >= 1


def test_diagnostics_tables_have_no_user_device_or_ip_column(db_factory):
    engine = db_factory.kw["bind"]
    for table in ("event_counts", "client_errors"):
        columns = {c["name"] for c in inspect(engine).get_columns(table)}
        assert not columns & {"user_id", "device_id", "ip", "ip_address", "subject_hash"}, table


def test_routes_need_no_sign_in_and_ignore_a_token(client, db_factory):
    headers = {"Authorization": f"Bearer {JWT}"}
    assert client.post("/api/diagnostics/events", json={"events": [{"name": "tutorial_done"}]}, headers=headers).status_code == 204
    assert counts(db_factory) == {("tutorial_done", ""): 1}
