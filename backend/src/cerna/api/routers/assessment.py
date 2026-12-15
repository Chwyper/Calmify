"""Asesmen manual: jawaban kuesioner -> diagnosa terurut."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from cerna.api.deps import get_kb
from cerna.api.schemas import DiagnoseIn, DiagnoseOut, HasilOut, RekomendasiOut
from cerna.engine import jalankan_diagnosa
from cerna.kb import KnowledgeBase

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

    hasil = []
    for h in jalankan_diagnosa(kb, body.jawaban, scope):
        d = kb.diagnoses[h.kode]
        hasil.append(
            HasilOut(
                kode=h.kode,
                nama=h.nama,
                keyakinan=h.keyakinan,
                gejala_cocok=h.gejala_cocok,
                total_gejala=h.total_gejala,
                urgensi=d.urgensi,
                rekomendasi=RekomendasiOut(**d.rekomendasi.model_dump()),
                status_verifikasi=d.status_verifikasi,
            )
        )
    return DiagnoseOut(hasil=hasil)
