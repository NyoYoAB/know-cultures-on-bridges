"""Tests of the test harness itself: environment, no-network guard, and fakes."""
import asyncio
import socket

import pytest

from app.config import get_settings


def test_health_through_the_client(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_test_environment_beats_the_shell():
    settings = get_settings()
    assert settings.cors_origin_list == ["https://app.example.com"]
    assert settings.debug is False
    assert settings.database_url == ""


def test_docs_are_off_outside_debug(client):
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_a_real_host_is_blocked():
    with pytest.raises(RuntimeError, match="tried to reach the network"):
        socket.socket().connect(("93.184.216.34", 80))


def test_fake_google_good_and_bad_code(fake_google):
    claims = asyncio.run(fake_google.exchange_code("good-code"))
    assert claims["sub"] == "google-sub-1"
    with pytest.raises(ValueError):
        asyncio.run(fake_google.exchange_code("bad"))
    assert [c["code"] for c in fake_google.calls] == ["good-code", "bad"]


def test_fake_google_can_fail(fake_google):
    fake_google.fail_with = TimeoutError("provider down")
    with pytest.raises(TimeoutError):
        asyncio.run(fake_google.exchange_code("good-code"))


def test_fake_apple_hides_email_when_the_user_does(fake_apple):
    fake_apple.email = None
    assert "email" not in asyncio.run(fake_apple.exchange_code("good-code"))


def test_fake_mailer_keeps_the_code(fake_mailer):
    asyncio.run(fake_mailer.send_code("a@example.com", "123456"))
    assert fake_mailer.last_code() == "123456"
    assert fake_mailer.sent[0]["to"] == "a@example.com"
