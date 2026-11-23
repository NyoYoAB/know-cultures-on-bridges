"""Account export and deletion (S-33, FR-10, NFR-03)."""
import json
import logging
import os
import uuid
from datetime import datetime, timezone

import pytest

os.environ.setdefault("JWT_SECRET_KEY", "t" * 48)
os.environ.setdefault("IDENTITY_PEPPER", "p" * 48)

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import func, select  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

from app.db import get_db, make_engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Base, EventCount, Identity, LevelProgress, User, UserFlags  # noqa: E402
from app.services.tokens import create_token  # noqa: E402

T0 = datetime(2026, 11, 1, 12, 0, tzinfo=timezone.utc)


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
def client(db_factory):
    return TestClient(app)


def player(db_factory, tag: str) -> uuid.UUID:
    """A user with two identities, two levels and flags. `tag` makes the rows of each user unique."""
    with db_factory() as db:
        user = User()
        db.add(user)
        db.flush()
        db.add_all([
            Identity(user_id=user.id, provider="google", subject_hash=f"{tag}-g".ljust(64, "0")),
            Identity(user_id=user.id, provider="email", subject_hash=f"{tag}-e".ljust(64, "0")),
            LevelProgress(user_id=user.id, level_id="w1-l01", best_stars=3, first_completed_at=T0),
            LevelProgress(user_id=user.id, level_id="w1-l02", best_stars=1),
            UserFlags(user_id=user.id, tutorial_done=True),
        ])
        db.commit()
        return user.id


def auth(user_id: uuid.UUID) -> dict:
    return {"Authorization": f"Bearer {create_token(user_id)}"}


def rows_of(db_factory, user_id: uuid.UUID) -> int:
    with db_factory() as db:
        n = db.scalar(select(func.count()).select_from(User).where(User.id == user_id))
        for table in (Identity, LevelProgress, UserFlags):
            n += db.scalar(select(func.count()).select_from(table).where(table.user_id == user_id))
        return n


# --- export ---------------------------------------------------------------------------------

def test_export_holds_all_rows_of_the_user_and_nothing_of_others(client, db_factory):
    me, other = player(db_factory, "me"), player(db_factory, "other")
    response = client.get("/api/me/export", headers=auth(me))
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/json")
    assert response.headers["content-disposition"].startswith("attachment;")
    assert response.headers["cache-control"] == "no-store"
    data = response.json()
    assert data["user"]["userId"] == str(me)
    assert sorted(i["provider"] for i in data["identities"]) == ["email", "google"]
    assert [p["levelId"] for p in data["progress"]] == ["w1-l01", "w1-l02"]
    assert data["progress"][0]["bestStars"] == 3
    assert data["flags"]["tutorialDone"] is True
    # 1 user + 2 identities + 2 levels + 1 flags row = every row the user has
    assert 1 + len(data["identities"]) + len(data["progress"]) + 1 == rows_of(db_factory, me)
    text = response.text
    assert str(other) not in text and "other-" not in text


def test_export_of_a_new_user_has_empty_lists(client, db_factory):
    with db_factory() as db:
        user = User()
        db.add(user)
        db.commit()
        uid = user.id
    data = client.get("/api/me/export", headers=auth(uid)).json()
    assert data["identities"] == [] and data["progress"] == [] and data["flags"] is None


def test_export_needs_a_token(client):
    assert client.get("/api/me/export").status_code == 401


# --- delete ---------------------------------------------------------------------------------

def test_delete_removes_all_rows_and_the_old_token_stops_working(client, db_factory):
    me, other = player(db_factory, "me"), player(db_factory, "other")
    before_other = rows_of(db_factory, other)
    response = client.request("DELETE", "/api/me", headers=auth(me), json={"confirm": "DELETE"})
    assert response.status_code == 204
    assert rows_of(db_factory, me) == 0
    assert rows_of(db_factory, other) == before_other
    assert client.get("/api/me", headers=auth(me)).status_code == 401
    assert client.get("/api/me/export", headers=auth(me)).status_code == 401
    assert client.request("DELETE", "/api/me", headers=auth(me), json={"confirm": "DELETE"}).status_code == 401


@pytest.mark.parametrize("body", [None, {}, {"confirm": "delete"}, {"confirm": "yes"}, {"confirm": True}])
def test_delete_needs_the_exact_confirmation(client, db_factory, body):
    me = player(db_factory, "me")
    kwargs = {} if body is None else {"json": body}
    assert client.request("DELETE", "/api/me", headers=auth(me), **kwargs).status_code == 422
    assert rows_of(db_factory, me) == 6


def test_delete_is_one_transaction(client, db_factory, monkeypatch):
    """If a step fails, nothing is removed."""
    me = player(db_factory, "me")
    from app.services import account as me_router

    real_delete = me_router.delete

    def failing_delete(table):
        if table is User:
            raise RuntimeError("database went away")
        return real_delete(table)

    monkeypatch.setattr(me_router, "delete", failing_delete)
    with pytest.raises(RuntimeError):
        client.request("DELETE", "/api/me", headers=auth(me), json={"confirm": "DELETE"})
    assert rows_of(db_factory, me) == 6


def test_delete_keeps_anonymous_counts(client, db_factory):
    me = player(db_factory, "me")
    with db_factory() as db:
        db.add(EventCount(day=T0.date(), name="level_complete", level_id="w1-l01", count=4))
        db.commit()
    client.request("DELETE", "/api/me", headers=auth(me), json={"confirm": "DELETE"})
    with db_factory() as db:
        assert db.scalar(select(EventCount.count)) == 4


def test_deletion_log_record_has_no_personal_data(client, db_factory, caplog):
    me = player(db_factory, "me")
    with caplog.at_level(logging.INFO):
        client.request("DELETE", "/api/me", headers=auth(me), json={"confirm": "DELETE"})
    records = [r for r in caplog.records if r.name == "kcb.account"]
    assert len(records) == 1
    line = records[0].getMessage()
    assert "account deleted" in line
    assert str(me) not in line and me.hex not in line and "me-" not in line
    assert json.dumps(line)  # plain text, counts only
