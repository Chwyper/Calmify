from __future__ import annotations

from fastapi import Request

from calmify.kb import KnowledgeBase


def get_kb(request: Request) -> KnowledgeBase:
    return request.app.state.kb
