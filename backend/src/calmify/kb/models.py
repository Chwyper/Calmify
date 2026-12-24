"""Skema Knowledge Base v2 (pydantic). Sumber kebenaran struktur data di `data/kb/`.

Aturan: field klinis yang belum divalidasi pakar dibiarkan `belum_*`/None, tidak ditebak.
"""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, Field

Tipe = Literal["mayor", "minor", "belum_ditentukan"]
Status = Literal["belum_tervalidasi", "tervalidasi"]
Urgensi = Literal["low", "medium", "high", "critical"]

KODE_DIAGNOSA = r"^P\d{2}$"
KODE_GEJALA = r"^G\d{2}$"


class Kontak(BaseModel):
    siapa: str
    alasan: str


class Rekomendasi(BaseModel):
    ringkas: str
    detail: list[str]
    hubungi: list[Kontak]


class GejalaRelasi(BaseModel):
    """Relasi diagnosa-gejala beserta bobot pakar dan jejak sumbernya."""

    kode: str = Field(pattern=KODE_GEJALA)
    nama: str
    cf_pakar: float = Field(ge=-1.0, le=1.0)  # negatif = gejala penyangkal (I3), belum dipakai
    tipe: Tipe = "belum_ditentukan"
    sumber: str
    status_verifikasi: Status = "belum_tervalidasi"


class Diagnosa(BaseModel):
    kode: str = Field(pattern=KODE_DIAGNOSA)
    nama: str
    kategori: str
    kerangka_acuan: str
    deskripsi: str
    urgensi: Urgensi
    kritis: bool = False  # True = tidak boleh dipangkas oleh logika apa pun (lihat Prinsip 2)
    min_mayor: int | None = Field(default=None, ge=1)
    rekomendasi: Rekomendasi
    gejala: list[GejalaRelasi] = Field(min_length=1)
    sumber: str
    status_verifikasi: Status = "belum_tervalidasi"


class Kategori(BaseModel):
    id: str
    label: str
    icon: str
    deskripsi: str
    warna: str


class KataKunci(BaseModel):
    kata: str
    bobot: float = Field(gt=0.0, le=1.0)
    asal: str


class KataKunciDiagnosa(BaseModel):
    diagnosa: str = Field(pattern=KODE_DIAGNOSA)
    gejala: dict[str, list[KataKunci]]


class NlpRules(BaseModel):
    negasi: list[str] = Field(default_factory=list)
    batas_konteks: list[str] = Field(default_factory=list)
    intensitas_default: float = Field(default=0.6, gt=0.0, le=1.0)
    modifier_intensitas: dict[str, Annotated[float, Field(gt=0.0, le=1.0)]] = Field(
        default_factory=dict
    )
