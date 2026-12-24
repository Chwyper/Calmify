"""Asesmen manual: jawaban kuesioner -> diagnosa terurut."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from calmify.api.convert import hasil_out, krisis_out
from calmify.api.deps import get_kb
from calmify.api.schemas import DiagnoseIn, DiagnoseOut
from calmify.engine import jalankan_diagnosa
from calmify.kb import KnowledgeBase

router = APIRouter(prefix="/api/assessment", tags=["assessment"])


@router.post("/diagnose", response_model=DiagnoseOut)
def diagnose(body: DiagnoseIn, kb: Annotated[KnowledgeBase, Depends(get_kb)]) -> DiagnoseOut:
    unknown = sorted(set(body.jawaban) - set(kb.gejala_names))
    if unknown:
        raise HTTPException(422, f"Kode gejala tidak dikenal: {', '.join(unknown)}")

    scope = None
    if body.kategori is not None:
        if body.kategori not in kb.categories:
            raise HTTPException(404, f"Kategori '{body.kategori}' tidak ditemukan")
        scope = [d.kode for d in kb.diagnoses_in(body.kategori)]

    hasil = jalankan_diagnosa(kb, body.jawaban, scope)
    krisis = krisis_out(kb) if any(h.kode == "P12" for h in hasil) else None
    return DiagnoseOut(hasil=[hasil_out(kb, h) for h in hasil], krisis=krisis)
