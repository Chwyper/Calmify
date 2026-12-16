"""Chatbot. BELUM DIIMPLEMENTASI (T-020): bergantung pada nlp/lexicon (T-010) dan safety (T-001)."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("", status_code=501)
def chat() -> None:
    raise HTTPException(501, "Chatbot belum diimplementasi (lihat T-020 di .agents/docs/task.md)")
