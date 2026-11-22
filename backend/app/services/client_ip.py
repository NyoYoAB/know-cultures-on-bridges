"""The client address for rate limits, safe behind a known number of proxies.

X-Forwarded-For is a list. The client can write any values at its start; each proxy appends the
address it saw at the end. So only the last TRUSTED_PROXY_HOPS entries can be trusted, and the
client address is the entry at position -TRUSTED_PROXY_HOPS. Render has one proxy in front of the
app, so production uses TRUSTED_PROXY_HOPS=1. With 0 (local work) the header is ignored.

uvicorn must NOT run with --forwarded-allow-ips='*': it would take the first, client-written entry.
"""
from fastapi import Request

from ..config import get_settings


def client_ip(request: Request) -> str:
    hops = get_settings().trusted_proxy_hops
    direct = request.client.host if request.client else "unknown"
    if hops <= 0:
        return direct
    header = request.headers.get("x-forwarded-for", "")
    parts = [p.strip() for p in header.split(",") if p.strip()]
    if len(parts) < hops:
        return direct
    return parts[-hops]
