"""Data baca-saja untuk UI: kategori, pertanyaan, detail diagnosa."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from calmify.api.deps import get_kb
from calmify.api.schemas import (
    DiagnosaDetailOut,
    GejalaOut,
    KategoriOut,
    PertanyaanOut,
    RekomendasiOut,
)
from calmify.kb import KnowledgeBase

router = APIRouter(prefix="/api", tags=["catalog"])
KB = Annotated[KnowledgeBase, Depends(get_kb)]


@router.get("/categories", response_model=list[KategoriOut])
def list_categories(kb: KB) -> list[KategoriOut]:
    return [
        KategoriOut(
            **c.model_dump(),
            jumlah_pertanyaan=len(kb.questions_for_category(c.id)),
            diagnosa=[d.kode for d in kb.diagnoses_in(c.id)],
        )
        for c in kb.categories.values()
    ]


@router.get("/categories/{category_id}/questions", response_model=list[PertanyaanOut])
def list_questions(category_id: str, kb: KB) -> list[PertanyaanOut]:
    if category_id not in kb.categories:
        raise HTTPException(404, f"Kategori '{category_id}' tidak ditemukan")
    return [PertanyaanOut(kode=q.kode, nama=q.nama) for q in kb.questions_for_category(category_id)]


@router.get("/diagnoses/{kode}", response_model=DiagnosaDetailOut)
def get_diagnosis(kode: str, kb: KB) -> DiagnosaDetailOut:
    d = kb.diagnoses.get(kode)
    if d is None:
        raise HTTPException(404, f"Diagnosa '{kode}' tidak ditemukan")
    return DiagnosaDetailOut(
        kode=d.kode,
        nama=d.nama,
        kategori=d.kategori,
        deskripsi=d.deskripsi,
        urgensi=d.urgensi,
        kritis=d.kritis,
        gejala=[GejalaOut(kode=g.kode, nama=g.nama) for g in d.gejala],
        rekomendasi=RekomendasiOut(**d.rekomendasi.model_dump()),
        status_verifikasi=d.status_verifikasi,
    )
