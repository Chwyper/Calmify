from __future__ import annotations

from fastapi import Request

from calmify.kb import KnowledgeBase
from calmify.nlp import Normalizer, SymptomExtractor


def get_kb(request: Request) -> KnowledgeBase:
    return request.app.state.kb


def get_extractor(request: Request) -> SymptomExtractor:
    return request.app.state.extractor


def get_normalizer(request: Request) -> Normalizer:
    return request.app.state.normalizer
