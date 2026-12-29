from __future__ import annotations

import time
from collections import deque

from fastapi import Request

from calmify.kb import KnowledgeBase
from calmify.nlp import Normalizer, SymptomExtractor


class RateLimiter:
    """Batas pemakaian LLM per IP (D-5): maks `limit` permintaan per `window` detik."""

    # shortcut: in-memory per-process limiter, pindah ke store bersama bila multi-worker
    def __init__(self, limit: int = 20, window: float = 60.0) -> None:
        self.limit = limit
        self.window = window
        self._hits: dict[str, deque[float]] = {}

    def allow(self, key: str, now: float | None = None) -> bool:
        t = time.monotonic() if now is None else now
        q = self._hits.setdefault(key, deque())
        cutoff = t - self.window
        while q and q[0] <= cutoff:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(t)
        return True


def get_kb(request: Request) -> KnowledgeBase:
    return request.app.state.kb


def get_extractor(request: Request) -> SymptomExtractor:
    return request.app.state.extractor


def get_normalizer(request: Request) -> Normalizer:
    return request.app.state.normalizer


def get_llm_limiter(request: Request) -> RateLimiter:
    return request.app.state.llm_limiter
