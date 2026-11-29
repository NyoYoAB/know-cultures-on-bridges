"""FastAPI entry point: settings, middleware, routers, and health routes."""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import log_filters
from .config import get_settings
from .middleware import BodySizeLimitMiddleware, SecurityHeadersMiddleware

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
# uvicorn sets up its loggers before it imports the app, so the filter stays in place.
log_filters.install()

settings = get_settings()

# Largest legitimate body: a progress PUT with every level is about 10 KB (S-35: 64 KB).
MAX_REQUEST_BYTES = 64 * 1024


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Log the configuration at start. Flush in-memory state at stop."""
    log_filters.install()  # again, in case logging was set up after import
    logger.info(f"Starting {settings.app_name}...")
    yield
    # Flush in-memory state here, for example: await usage.flush()
    logger.info("Shutting down...")


app = FastAPI(
    title=settings.app_name,
    description="A playful 2.5D crossword game for learning English on bridges around the world",
    version="1.0.0",
    lifespan=lifespan,
    # The schema shows the whole attack surface: local development only.
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
    openapi_url="/openapi.json" if settings.debug else None,
)

# Innermost: a 413 answer then also passes through CORS and the security headers.
app.add_middleware(BodySizeLimitMiddleware, max_bytes=MAX_REQUEST_BYTES)

# The API uses Bearer tokens, so cross-origin credentials stay off.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["Content-Disposition", "Retry-After"],
)

# Outermost (added last): it also covers CORS, 404 and 413 answers.
# HSTS only outside debug: a browser that sees HSTS for localhost keeps using https there.
# In debug, /docs and /redoc get no CSP: Swagger UI loads its scripts from a CDN.
app.add_middleware(
    SecurityHeadersMiddleware,
    hsts=not settings.debug,
    csp_exempt_paths=("/docs", "/redoc") if settings.debug else (),
)

# Routers: one per feature.
from .routers import auth_apple, auth_email, auth_google, diagnostics, me, progress  # noqa: E402

app.include_router(auth_google.router)
app.include_router(auth_apple.router)
app.include_router(auth_email.router)
app.include_router(me.router)
app.include_router(progress.router)
app.include_router(diagnostics.router)


@app.get("/")
async def root():
    """Liveness response at the root path."""
    return {"status": "healthy"}


@app.get("/health")
async def health_check():
    """Health check for the host. It does not show which services are configured."""
    return {"status": "healthy"}
