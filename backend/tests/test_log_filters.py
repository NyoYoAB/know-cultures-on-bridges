"""The OAuth code, state and nonce never reach the access log (test finding on #75)."""
import logging

from app import log_filters
from app.log_filters import RedactAuthQuery, redact_query


def access_record(path: str) -> logging.LogRecord:
    # The same shape as uvicorn's access record: client, method, path, HTTP version, status.
    return logging.LogRecord(
        "uvicorn.access", logging.INFO, __file__, 1,
        '%s - "%s %s HTTP/%s" %d', ("203.0.113.9:5000", "GET", path, "1.1", 302), None,
    )


def test_auth_query_is_redacted():
    record = access_record("/api/auth/google/callback?code=4/secret-code&state=abc123")
    RedactAuthQuery().filter(record)
    message = record.getMessage()
    assert "secret-code" not in message and "abc123" not in message
    assert "/api/auth/google/callback?[redacted]" in message


def test_start_route_nonce_is_redacted():
    record = access_record("/api/auth/google?nonce=0f8e2c1a-6b7d-4c3e-9a10-2b3c4d5e6f70&platform=web")
    RedactAuthQuery().filter(record)
    assert "0f8e2c1a" not in record.getMessage()


def test_other_paths_and_auth_paths_without_query_stay():
    assert redact_query("/api/progress?x=1") == "/api/progress?x=1"
    assert redact_query("/api/auth/email/start") == "/api/auth/email/start"
    assert redact_query("/health") == "/health"


def test_records_with_other_shapes_pass_unchanged():
    record = logging.LogRecord("uvicorn.access", logging.INFO, __file__, 1, "plain %s", ("text",), None)
    assert RedactAuthQuery().filter(record) is True
    assert record.getMessage() == "plain text"


def test_filter_is_installed_on_uvicorn_access_once():
    import app.main  # noqa: F401  (import installs the filter)

    log_filters.install()
    filters = [f for f in logging.getLogger("uvicorn.access").filters if isinstance(f, RedactAuthQuery)]
    assert len(filters) == 1
