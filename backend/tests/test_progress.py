"""Progress sync API and merge rule (S-29, ADR-0004)."""
import os
import random
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

os.environ.setdefault("JWT_SECRET_KEY", "t" * 48)
os.environ.setdefault("IDENTITY_PEPPER", "p" * 48)

from alembic import command  # noqa: E402
from alembic.autogenerate import compare_metadata  # noqa: E402
from alembic.config import Config  # noqa: E402
from alembic.migration import MigrationContext  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.db import get_db, make_engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Base, User  # noqa: E402
from app.services.progress import Entry, merge_entry, merge_maps  # noqa: E402
from app.services.tokens import create_token  # noqa: E402

BACKEND = Path(__file__).resolve().parents[1]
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


def new_user(db_factory) -> uuid.UUID:
    with db_factory() as db:
        user = User()
        db.add(user)
        db.commit()
        return user.id


def auth(user_id: uuid.UUID) -> dict:
    return {"Authorization": f"Bearer {create_token(user_id)}"}


# --- merge rule -----------------------------------------------------------------------------

def test_merge_keeps_higher_stars_and_earliest_time():
    a = Entry(2, T0 + timedelta(days=1))
    b = Entry(3, T0)
    assert merge_entry(a, b) == Entry(3, T0)
    assert merge_entry(a, None) == a
    assert merge_entry(None, b) == b
    assert merge_entry(Entry(1, None), Entry(1, T0)) == Entry(1, T0)


def test_merge_is_commutative_associative_and_idempotent():
    rng = random.Random(2026)
    ids = ["w1-l01", "w1-l02", "w2-l01"]

    def rand_map():
        return {
            k: Entry(rng.randint(1, 3), rng.choice([None, T0 + timedelta(hours=rng.randint(0, 99))]))
            for k in ids if rng.random() < 0.7
        }

    for _ in range(300):
        a, b, c = rand_map(), rand_map(), rand_map()
        assert merge_maps(a, b) == merge_maps(b, a)
        assert merge_maps(merge_maps(a, b), c) == merge_maps(a, merge_maps(b, c))
        assert merge_maps(a, a) == a


# --- API ------------------------------------------------------------------------------------

def test_put_merges_and_keeps_higher_value(client, db_factory):
    uid = new_user(db_factory)
    first = client.put("/api/progress", headers=auth(uid), json={
        "levels": [{"levelId": "w1-l01", "bestStars": 3, "firstCompletedAt": T0.isoformat()}],
        "tutorialDone": True,
    })
    assert first.status_code == 200
    # Another device sends a worse, later result and no tutorial flag: nothing is lost.
    second = client.put("/api/progress", headers=auth(uid), json={
        "levels": [
            {"levelId": "w1-l01", "bestStars": 1, "firstCompletedAt": (T0 + timedelta(days=2)).isoformat()},
            {"levelId": "w1-l02", "bestStars": 2},
        ],
    })
    body = second.json()
    assert second.status_code == 200
    assert body["tutorialDone"] is True
    levels = {x["levelId"]: x for x in body["levels"]}
    assert levels["w1-l01"]["bestStars"] == 3
    assert levels["w1-l01"]["firstCompletedAt"].startswith("2026-11-01T12:00:00")
    assert levels["w1-l02"]["bestStars"] == 2
    assert "serverTime" in body
    # Same request again: same result (idempotent).
    again = client.put("/api/progress", headers=auth(uid), json={"levels": [{"levelId": "w1-l02", "bestStars": 2}]})
    assert {x["levelId"]: x["bestStars"] for x in again.json()["levels"]} == {"w1-l01": 3, "w1-l02": 2}
    assert client.get("/api/progress", headers=auth(uid)).json()["levels"] == again.json()["levels"]


def test_order_of_devices_does_not_matter(client, db_factory):
    a = {"levels": [{"levelId": "w1-l01", "bestStars": 2}, {"levelId": "w1-l03", "bestStars": 3}]}
    b = {"levels": [{"levelId": "w1-l01", "bestStars": 3}, {"levelId": "w1-l02", "bestStars": 1}], "tutorialDone": True}
    u1, u2 = new_user(db_factory), new_user(db_factory)
    client.put("/api/progress", headers=auth(u1), json=a)
    r1 = client.put("/api/progress", headers=auth(u1), json=b).json()
    client.put("/api/progress", headers=auth(u2), json=b)
    r2 = client.put("/api/progress", headers=auth(u2), json=a).json()
    assert r1["levels"] == r2["levels"] and r1["tutorialDone"] == r2["tutorialDone"] is True


def test_user_comes_from_the_token_not_the_body(client, db_factory):
    alice, bob = new_user(db_factory), new_user(db_factory)
    r = client.put("/api/progress", headers=auth(alice), json={
        "userId": str(bob), "levels": [{"levelId": "w1-l01", "bestStars": 3}],
    })
    assert r.status_code == 422  # unknown fields are refused
    client.put("/api/progress", headers=auth(alice), json={"levels": [{"levelId": "w1-l01", "bestStars": 3}]})
    assert client.get("/api/progress", headers=auth(bob)).json()["levels"] == []
    assert client.get("/api/progress?user_id=" + str(alice), headers=auth(bob)).json()["levels"] == []


@pytest.mark.parametrize("body", [
    {"levels": [{"levelId": "w1-l01", "bestStars": 4}]},
    {"levels": [{"levelId": "w1-l01", "bestStars": 0}]},
    {"levels": [{"levelId": "level-1", "bestStars": 2}]},
    {"levels": [{"levelId": "w0-l01", "bestStars": 2}]},
    {"levels": [{"levelId": f"w1-l{i % 100:02d}", "bestStars": 1} for i in range(501)]},
    {"levels": "all"},
])
def test_bad_bodies_return_422(client, db_factory, body):
    uid = new_user(db_factory)
    assert client.put("/api/progress", headers=auth(uid), json=body).status_code == 422


def test_unknown_but_valid_level_ids_are_kept(client, db_factory):
    uid = new_user(db_factory)
    r = client.put("/api/progress", headers=auth(uid), json={"levels": [{"levelId": "w9-l99", "bestStars": 2}]})
    assert r.json()["levels"][0]["levelId"] == "w9-l99"


@pytest.mark.parametrize("headers", [
    {},
    {"Authorization": "Bearer not-a-token"},
    {"Authorization": "Basic abc"},
    {"Authorization": f"Bearer {create_token(uuid.uuid4())}"},  # valid signature, user does not exist
])
def test_missing_or_bad_token_returns_401_with_fixed_text(client, db_factory, headers):
    for method in ("get", "put"):
        r = getattr(client, method)("/api/progress", headers=headers, **({"json": {}} if method == "put" else {}))
        assert r.status_code == 401
        assert r.json() == {"detail": "Please sign in to continue."}


def test_expired_and_foreign_tokens_are_refused(client, db_factory):
    import jwt as pyjwt
    uid = new_user(db_factory)
    now = datetime.now(timezone.utc)
    base = {"sub": str(uid), "iss": "know-cultures-on-bridges", "aud": "kcb-app"}
    key = get_settings().jwt_secret_key  # the live key, so only expiry or the other key can fail
    valid = pyjwt.encode({**base, "iat": now, "exp": now + timedelta(days=1)}, key, algorithm="HS256")
    assert client.get("/api/progress", headers={"Authorization": f"Bearer {valid}"}).status_code == 200
    expired = pyjwt.encode({**base, "iat": now - timedelta(days=40), "exp": now - timedelta(days=10)}, key, algorithm="HS256")
    other_key = pyjwt.encode({**base, "iat": now, "exp": now + timedelta(days=1)}, "o" * 48, algorithm="HS256")
    for token in (expired, other_key):
        assert client.get("/api/progress", headers={"Authorization": f"Bearer {token}"}).status_code == 401


# --- migrations -----------------------------------------------------------------------------

def test_migrations_create_the_same_schema_as_the_models(tmp_path):
    url = f"sqlite:///{(tmp_path / 'm.db').as_posix()}"
    cfg = Config(str(BACKEND / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND / "alembic"))
    cfg.attributes["url"] = url
    command.upgrade(cfg, "head")
    engine = make_engine(url)
    with engine.connect() as conn:
        diff = compare_metadata(MigrationContext.configure(conn), Base.metadata)
    engine.dispose()
    assert diff == [], diff
    command.downgrade(cfg, "base")
