"""Asesmen manual: jawaban kuesioner -> diagnosa terurut."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from calmify.api.deps import get_kb
from calmify.api.schemas import (
    DiagnoseIn,
    DiagnoseOut,
    GejalaKontribusiOut,
    HasilOut,
    KontakOut,
    KrisisOut,
    RekomendasiOut,
)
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

    hasil_mentah = jalankan_diagnosa(kb, body.jawaban, scope)
    hasil = []
    for h in hasil_mentah:
        d = kb.diagnoses[h.kode]
        hasil.append(
            HasilOut(
                kode=h.kode,
                nama=h.nama,
                keyakinan=h.keyakinan,
                gejala_cocok=h.gejala_cocok,
                total_gejala=h.total_gejala,
                status=h.status,
                trace=[
                    GejalaKontribusiOut(
                        kode=t.kode,
                        nama=t.nama,
                        cf_pakar=t.cf_pakar,
                        cf_user=t.cf_user,
                        cf_gejala=t.cf_gejala,
                    )
                    for t in h.trace
                ],
                urgensi=d.urgensi,
                rekomendasi=RekomendasiOut(**d.rekomendasi.model_dump()),
                status_verifikasi=d.status_verifikasi,
            )
        )

    krisis = None
    if any(h.kode == "P12" for h in hasil_mentah):
        p12 = kb.diagnoses["P12"]
        krisis = KrisisOut(
            diagnosa="P12",
            kontak=[KontakOut(**k.model_dump()) for k in p12.rekomendasi.hubungi],
        )
    return DiagnoseOut(hasil=hasil, krisis=krisis)
