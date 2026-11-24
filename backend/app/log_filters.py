"""Logging filters that keep secrets out of the logs.

uvicorn's access log prints the full request path with its query string. On /api/auth/* that
query holds the OAuth `code`, `state` and the login `nonce`. Production also runs uvicorn with
--no-access-log (render.yaml, Procfile); this filter covers every other way the app is started.
"""
import logging

AUTH_PREFIX = "/api/auth"


def redact_query(path: str) -> str:
    """Drop the query string of an auth path. Other paths stay as they are."""
    if isinstance(path, str) and path.startswith(AUTH_PREFIX) and "?" in path:
        return path.split("?", 1)[0] + "?[redacted]"
    return path


class RedactAuthQuery(logging.Filter):
    """Redact the query string of /api/auth/* in uvicorn access records (args: client, method, path, ...)."""

    def filter(self, record: logging.LogRecord) -> bool:
        args = record.args
        if isinstance(args, tuple) and len(args) >= 3:
            record.args = (*args[:2], redact_query(args[2]), *args[3:])
        return True


def install() -> None:
    access = logging.getLogger("uvicorn.access")
    if not any(isinstance(f, RedactAuthQuery) for f in access.filters):
        access.addFilter(RedactAuthQuery())
    # httpx and httpcore log every request URL at INFO and DEBUG. Keep them to warnings, so that no
    # URL with a code or token in its query can reach the log (S-35).
    for name in ("httpx", "httpcore"):
        logging.getLogger(name).setLevel(logging.WARNING)
