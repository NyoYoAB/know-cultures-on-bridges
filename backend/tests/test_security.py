"""API security baseline (S-35, skill: api-security-hardening).

Headers, 64 KB body limit, CORS allow list, docs off, bounded request models, the sign-in rate
limit, and no secrets in the logs.
"""
import importlib
import logging
import types
import typing
from datetime import datetime

import annotated_types
import pytest
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient
from pydantic import BaseModel

import app.main as main_module
from app.config import get_settings
from app.main import MAX_REQUEST_BYTES, app
from app.routers import auth_google
from app.services import mailer as mailer_service
from tests.test_auth_google import (  # noqa: F401 - fixtures
    NONCE,
    STATE,
    configured,
    db_factory,
    fragment,
    start_cookies,
)

ORIGIN = "https://app.example.com"  # CORS_ORIGINS in conftest
HEADERS = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "cache-control": "no-store",
}


@pytest.fixture()
def client(db_factory):  # noqa: F811
    return TestClient(app, follow_redirects=False)


def assert_security_headers(response):
    for name, value in HEADERS.items():
        assert response.headers[name] == value, name
    assert response.headers["content-security-policy"] == "default-src 'none'; frame-ancestors 'none'"
    assert response.headers["strict-transport-security"].startswith("max-age=31536000")


# --- headers and docs -----------------------------------------------------------------------------

def test_headers_on_success_404_and_preflight(client):
    assert_security_headers(client.get("/health"))
    missing = client.get("/does-not-exist")
    assert missing.status_code == 404
    assert_security_headers(missing)
    preflight = client.options("/api/progress", headers={"Origin": ORIGIN, "Access-Control-Request-Method": "PUT"})
    assert preflight.status_code == 200
    assert_security_headers(preflight)


def test_headers_on_auth_redirect(client, configured):  # noqa: F811
    response = client.get("/api/auth/google", params={"nonce": NONCE})
    assert response.status_code == 302
    assert_security_headers(response)


def test_no_second_cache_control_header(client):
    assert client.get("/health").headers.get_list("cache-control") == ["no-store"]


@pytest.mark.parametrize("path", ["/docs", "/redoc", "/openapi.json"])
def test_docs_are_off_without_debug(client, path):
    assert client.get(path).status_code == 404


# --- body limit -----------------------------------------------------------------------------------

def test_limit_is_64_kb():
    assert MAX_REQUEST_BYTES == 64 * 1024


def test_body_over_64_kb_gives_413_with_cors_and_security_headers(client):
    response = client.put(
        "/api/progress",
        content=b"x" * (MAX_REQUEST_BYTES + 1),
        headers={"Origin": ORIGIN, "Content-Type": "application/json"},
    )
    assert response.status_code == 413
    assert response.json() == {"detail": "The request is too large."}
    assert response.headers["access-control-allow-origin"] == ORIGIN
    assert_security_headers(response)


def test_chunked_body_over_64_kb_gives_413(client):
    def chunks():
        for _ in range(3):
            yield b"x" * (MAX_REQUEST_BYTES // 2)

    request = client.build_request("POST", "/api/auth/email/start", content=chunks())
    assert "content-length" not in request.headers
    assert client.send(request).status_code == 413


def test_full_progress_upload_fits_under_the_limit():
    # 5 worlds x 10 levels, each entry in its longest form.
    entry = '{"levelId":"w5-l10","bestStars":3,"firstCompletedAt":"2026-11-23T15:18:00.000000+00:00"},'
    assert len(entry) * 50 + 100 < MAX_REQUEST_BYTES


# --- CORS -----------------------------------------------------------------------------------------

def test_unknown_origin_gets_no_cors_headers(client):
    preflight = {"Access-Control-Request-Method": "PUT"}
    allowed = client.options("/api/progress", headers={"Origin": ORIGIN, **preflight})
    denied = client.options("/api/progress", headers={"Origin": "https://evil.example", **preflight})
    assert allowed.headers["access-control-allow-origin"] == ORIGIN
    assert "access-control-allow-origin" not in denied.headers
    assert "access-control-allow-credentials" not in allowed.headers


@pytest.fixture()
def native_app(monkeypatch):
    """The app built with the production origin list: the web origin and the two native web views."""
    monkeypatch.setenv("CORS_ORIGINS", f"{ORIGIN},capacitor://localhost,https://localhost")
    get_settings.cache_clear()
    try:
        yield importlib.reload(main_module).app
    finally:
        monkeypatch.undo()
        get_settings.cache_clear()
        importlib.reload(main_module)


@pytest.mark.parametrize("origin", [ORIGIN, "capacitor://localhost", "https://localhost"])
def test_allow_list_accepts_web_and_native_origins(native_app, origin):
    response = TestClient(native_app).options(
        "/api/progress", headers={"Origin": origin, "Access-Control-Request-Method": "PUT"}
    )
    assert response.headers["access-control-allow-origin"] == origin


@pytest.mark.parametrize(
    "origin", ["http://localhost", "capacitor://evil", "https://app.example.com.evil.test", "null"]
)
def test_allow_list_refuses_near_misses(native_app, origin):
    response = TestClient(native_app).options(
        "/api/progress", headers={"Origin": origin, "Access-Control-Request-Method": "PUT"}
    )
    assert "access-control-allow-origin" not in response.headers


# --- bounded request models -----------------------------------------------------------------------

SAFE_SCALARS = (bool, int, float, datetime)


def _has_max_length(metadata) -> bool:
    return any(isinstance(m, annotated_types.MaxLen) for m in metadata)


def _unbounded(model: type[BaseModel], seen: set) -> list[str]:
    """Names of string or list fields of the model (and its nested models) with no maximum length."""
    if model in seen:
        return []
    seen.add(model)
    problems = []
    for name, field in model.model_fields.items():
        problems += _check(f"{model.__name__}.{name}", field.annotation, field.metadata, seen)
    return problems


def _check(where: str, annotation, metadata, seen: set) -> list[str]:
    origin = typing.get_origin(annotation)
    if origin is typing.Literal:
        return []
    if origin in (typing.Union, types.UnionType):
        args = [a for a in typing.get_args(annotation) if a is not type(None)]
        return [p for a in args for p in _check(where, a, metadata, seen)]
    if origin is typing.Annotated:
        inner, *extra = typing.get_args(annotation)
        return _check(where, inner, [*metadata, *extra], seen)
    if annotation is str:
        return [] if _has_max_length(metadata) else [where]
    if origin in (list, set, tuple, frozenset):
        problems = [] if _has_max_length(metadata) else [where]
        for item in typing.get_args(annotation):
            problems += _check(f"{where}[]", item, [], seen)
        return problems
    if isinstance(annotation, type) and issubclass(annotation, BaseModel):
        return _unbounded(annotation, seen)
    if isinstance(annotation, type) and issubclass(annotation, SAFE_SCALARS):
        return []
    return [f"{where} ({annotation!r} has no rule in this test: add one)"]


def _api_routes(routes) -> list[APIRoute]:
    """All API routes, also inside included routers (FastAPI keeps those as one wrapper route)."""
    found = []
    for route in routes:
        if isinstance(route, APIRoute):
            found.append(route)
        elif hasattr(route, "original_router"):
            found += _api_routes(route.original_router.routes)
    return found


def _request_models() -> list[type[BaseModel]]:
    models = []
    for route in _api_routes(app.routes):
        if route.body_field is not None:
            annotation = route.body_field.field_info.annotation
            if isinstance(annotation, type) and issubclass(annotation, BaseModel):
                models.append(annotation)
    return models


def test_every_request_model_has_limits():
    models = _request_models()
    assert len(models) >= 4, models  # email start, email verify, progress, account delete
    assert [p for m in models for p in _unbounded(m, set())] == []


def test_checker_finds_unbounded_fields():
    class Loose(BaseModel):
        name: str
        tags: list[str]
        note: str | None = None

    assert sorted(_unbounded(Loose, set())) == ["Loose.name", "Loose.note", "Loose.tags", "Loose.tags[]"]


# --- sign-in rate limit ---------------------------------------------------------------------------

def test_31st_sign_in_call_from_one_ip_gives_429_with_retry_after(client, configured):  # noqa: F811
    for i in range(30):
        path = "/api/auth/google" if i % 2 else "/api/auth/google/callback"
        assert client.get(path, params={"nonce": NONCE}).status_code == 302
    response = client.get("/api/auth/google", params={"nonce": NONCE})
    assert response.status_code == 429
    assert 1 <= int(response.headers["retry-after"]) <= 15 * 60
    assert client.get("/api/auth/google/callback").status_code == 429


def test_sign_in_limit_is_per_client_ip(client, configured, monkeypatch):  # noqa: F811
    monkeypatch.setenv("TRUSTED_PROXY_HOPS", "1")
    get_settings.cache_clear()
    first = {"X-Forwarded-For": "203.0.113.7"}
    for _ in range(30):
        client.get("/api/auth/google", params={"nonce": NONCE}, headers=first)
    blocked = client.get("/api/auth/google", params={"nonce": NONCE}, headers=first)
    other = client.get("/api/auth/google", params={"nonce": NONCE}, headers={"X-Forwarded-For": "198.51.100.2"})
    assert blocked.status_code == 429
    assert other.status_code == 302


def test_retry_after_is_readable_by_the_web_app(client, configured):  # noqa: F811
    for _ in range(30):
        client.get("/api/auth/google", params={"nonce": NONCE})
    response = client.get("/api/auth/google", params={"nonce": NONCE}, headers={"Origin": ORIGIN})
    assert response.status_code == 429
    assert "retry-after" in response.headers["access-control-expose-headers"].lower()


# --- no secrets in the logs -----------------------------------------------------------------------

def test_sign_in_flows_log_no_code_state_nonce_token_or_email(
    client, configured, monkeypatch, fake_mailer, caplog  # noqa: F811
):
    monkeypatch.setenv("EMAIL_SIGNIN_ENABLED", "true")
    get_settings.cache_clear()
    monkeypatch.setattr(mailer_service, "mailer", fake_mailer)
    email = "Secret.Player@Example.com"
    secrets = [NONCE, STATE, "good-code", "bad-code-123", email, email.lower()]

    with caplog.at_level(logging.DEBUG):
        start = client.get("/api/auth/google", params={"nonce": NONCE})
        secrets.append(start.cookies[auth_google.STATE_COOKIE])
        start_cookies(client)
        ok = client.get("/api/auth/google/callback", params={"code": "good-code", "state": STATE})
        token = fragment(ok.headers["location"])["token"]
        secrets.append(token)
        start_cookies(client, state="other-state")
        client.get("/api/auth/google/callback", params={"code": "bad-code-123", "state": STATE})
        client.get("/api/progress", headers={"Authorization": f"Bearer {token}"})

        client.post("/api/auth/email/start", json={"email": email})
        code = fake_mailer.last_code()
        secrets.append(code)
        client.post("/api/auth/email/verify", json={"email": email, "code": f"{(int(code) + 1) % 10**6:06d}"})
        verified = client.post("/api/auth/email/verify", json={"email": email, "code": code})
        secrets.append(verified.json()["token"])

    assert caplog.records, "the failed sign-in must log a reason"
    text = "\n".join(r.getMessage() for r in caplog.records)
    for secret in secrets:
        assert secret not in text, f"a log line holds a secret that starts with {secret[:4]!r}"
