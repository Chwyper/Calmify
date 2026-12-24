"""Chatbot (T-020). State dibawa klien (D-8); server tidak menyimpan dan tidak mencatat teks pengguna."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request

from calmify.api.convert import hasil_out, krisis_out
from calmify.api.deps import RateLimiter, get_extractor, get_kb, get_llm_limiter, get_normalizer
from calmify.api.schemas import ChatIn, ChatOut, ChatStateModel
from calmify.dialog import ChatState, langkah
from calmify.kb import KnowledgeBase
from calmify.nlp import Normalizer, SymptomExtractor

router = APIRouter(prefix="/api/chat", tags=["chat"])


def _validasi(kb: KnowledgeBase, s: ChatStateModel) -> ChatState:
    names = kb.gejala_names
    kode = [*s.gejala, *s.sudah_ditanya, *([s.menunggu] if s.menunggu else [])]
    unknown = sorted({k for k in kode if k not in names})
    if unknown:
        raise HTTPException(422, f"Kode gejala tidak dikenal: {', '.join(unknown)}")
    return ChatState(s.gejala, s.menunggu, tuple(s.sudah_ditanya), s.jumlah_verifikasi)


@router.post("", response_model=ChatOut)
def chat(
    body: ChatIn,
    request: Request,
    kb: Annotated[KnowledgeBase, Depends(get_kb)],
    extractor: Annotated[SymptomExtractor, Depends(get_extractor)],
    normalizer: Annotated[Normalizer, Depends(get_normalizer)],
    limiter: Annotated[RateLimiter, Depends(get_llm_limiter)],
) -> ChatOut:
    state = _validasi(kb, body.state) if body.state else ChatState()
    ip = request.client.host if request.client else "unknown"
    # bila kuota LLM per IP penuh, jatuh kembali ke lexicon tanpa memblokir chat/krisis (NFR-04)
    aktif = normalizer if (body.pakai_llm and limiter.allow(ip)) else None
    b = langkah(state, body.pesan, kb, extractor, aktif)
    return ChatOut(
        balasan=b.teks,
        state=ChatStateModel(
            gejala=b.state.gejala,
            menunggu=b.state.menunggu,
            sudah_ditanya=list(b.state.sudah_ditanya),
            jumlah_verifikasi=b.state.jumlah_verifikasi,
        ),
        hasil=[hasil_out(kb, h) for h in b.hasil],
        krisis=krisis_out(kb) if b.krisis else None,
    )


@router.post("/reset", response_model=ChatStateModel)
def reset() -> ChatStateModel:
    return ChatStateModel()
