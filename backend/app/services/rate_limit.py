"""In-process sliding-window rate limits (pattern from llm-cost-guard-rate-limit, without the cost part).

One backend instance (ADR-0006), so memory is enough. A restart clears the counters, which only
makes the limits more lenient for a moment.
"""
import math
import threading
import time
from collections import deque

from fastapi import HTTPException


class RateLimiter:
    """At most `limit` hits per `window_seconds` for each key."""

    def __init__(self, limit: int, window_seconds: int, clock=time.monotonic):
        self.limit = limit
        self.window = window_seconds
        self._clock = clock
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def hit(self, key: str) -> int:
        """Count one hit. Return 0 when allowed, or the seconds to wait when the limit is reached."""
        now = self._clock()
        with self._lock:
            hits = self._hits.setdefault(key, deque())
            while hits and hits[0] <= now - self.window:
                hits.popleft()
            if len(hits) >= self.limit:
                return max(1, math.ceil(hits[0] + self.window - now))
            hits.append(now)
            if len(self._hits) > 10_000:  # drop idle keys so memory stays small
                for k in [k for k, v in self._hits.items() if not v]:
                    del self._hits[k]
            return 0

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


def enforce(limiter: RateLimiter, key: str) -> None:
    """Raise 429 with Retry-After when the key is over its limit."""
    wait = limiter.hit(key)
    if wait:
        raise HTTPException(
            status_code=429,
            detail="Too many tries. Please wait a little and try again.",
            headers={"Retry-After": str(wait)},
        )
