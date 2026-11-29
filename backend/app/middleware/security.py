"""
Security headers and a request body limit, as pure ASGI middleware (from api-security-hardening).
BaseHTTPMiddleware is not used because it can buffer streamed responses.
"""
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send


class SecurityHeadersMiddleware:
    """Add security headers to every response."""

    def __init__(self, app: ASGIApp, hsts: bool = True, csp_exempt_paths: tuple = ()) -> None:
        self.app = app
        # Swagger UI and ReDoc load scripts from a CDN, so "default-src 'none'" makes
        # them blank. Pass ("/docs", "/redoc") here only in debug, where they exist.
        self.csp_exempt_paths = tuple(csp_exempt_paths)
        self.headers = [
            (b"x-content-type-options", b"nosniff"),
            (b"x-frame-options", b"DENY"),
            (b"referrer-policy", b"no-referrer"),
            (b"content-security-policy", b"default-src 'none'; frame-ancestors 'none'"),
            (b"cache-control", b"no-store"),  # responses hold personal data
        ]
        if hsts:
            self.headers.append(
                (b"strict-transport-security", b"max-age=31536000; includeSubDomains")
            )

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = self.headers
        if self.csp_exempt_paths and scope["path"].startswith(self.csp_exempt_paths):
            headers = [h for h in headers if h[0] != b"content-security-policy"]

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                existing = list(message.get("headers", []))
                names = {name.lower() for name, _ in existing}
                message["headers"] = existing + [h for h in headers if h[0] not in names]
            await send(message)

        await self.app(scope, receive, send_with_headers)


class _BodyTooLarge(BaseException):
    # BaseException, not Exception: FastAPI turns any Exception raised while it reads a
    # JSON or form body into "400 There was an error parsing the body", not a 413.
    pass


class BodySizeLimitMiddleware:
    """Reject request bodies over a limit, also when no Content-Length is sent."""

    def __init__(self, app: ASGIApp, max_bytes: int) -> None:
        self.app = app
        self.max_bytes = max_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        too_large = JSONResponse({"detail": "The request is too large."}, status_code=413)
        for name, value in scope.get("headers", []):
            if name == b"content-length" and value.isdigit() and int(value) > self.max_bytes:
                await too_large(scope, receive, send)
                return

        received = 0
        started = False

        async def limited_receive() -> Message:
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > self.max_bytes:
                    raise _BodyTooLarge
            return message

        async def tracking_send(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.app(scope, limited_receive, tracking_send)
        except _BodyTooLarge:
            if not started:
                await too_large(scope, receive, send)
