"""Kontrak API (pydantic). Dari sini OpenAPI dibuat, lalu tipe TypeScript frontend digenerate."""

from __future__ import annotations

from typing import Annotated

from pydantic import BaseModel, Field

from calmify.engine import StatusKualitatif
from calmify.kb.models import KODE_GEJALA, Status, Urgensi


class KategoriOut(BaseModel):
    id: str
    label: str
    icon: str
    deskripsi: str
    warna: str
    jumlah_pertanyaan: int
    diagnosa: list[str]


class PertanyaanOut(BaseModel):
    kode: str
    nama: str


class KontakOut(BaseModel):
    siapa: str
    alasan: str


class KrisisOut(BaseModel):
    """Penanda krisis independen dari skor: selalu ada bila P12 muncul di hasil."""

    diagnosa: str
    kontak: list[KontakOut]


class RekomendasiOut(BaseModel):
    ringkas: str
    detail: list[str]
    hubungi: list[KontakOut]


class GejalaOut(BaseModel):
    kode: str
    nama: str


class DiagnosaDetailOut(BaseModel):
    kode: str
    nama: str
    kategori: str
    deskripsi: str
    urgensi: Urgensi
    kritis: bool
    gejala: list[GejalaOut]
    rekomendasi: RekomendasiOut
    status_verifikasi: Status


class DiagnoseIn(BaseModel):
    """Jawaban asesmen manual. Nilai 0-1 mengikuti skala 0 / 0.4 / 0.6 / 0.8 / 1.0."""

    jawaban: dict[
        Annotated[str, Field(pattern=KODE_GEJALA)], Annotated[float, Field(ge=0.0, le=1.0)]
    ]
    kategori: str | None = None


class GejalaKontribusiOut(BaseModel):
    kode: str
    nama: str
    cf_pakar: float
    cf_user: float
    cf_gejala: float


class HasilOut(BaseModel):
    kode: str
    nama: str
    keyakinan: float
    gejala_cocok: int
    total_gejala: int
    status: StatusKualitatif
    trace: list[GejalaKontribusiOut]
    urgensi: Urgensi
    rekomendasi: RekomendasiOut
    status_verifikasi: Status


class DiagnoseOut(BaseModel):
    hasil: list[HasilOut]
    krisis: KrisisOut | None = None


class ChatStateModel(BaseModel):
    """State chat yang dibawa klien (D-8). Divalidasi: kode gejala valid, nilai 0-1."""

    gejala: dict[
        Annotated[str, Field(pattern=KODE_GEJALA)], Annotated[float, Field(gt=0.0, le=1.0)]
    ] = Field(default_factory=dict)
    menunggu: Annotated[str, Field(pattern=KODE_GEJALA)] | None = None
    sudah_ditanya: list[Annotated[str, Field(pattern=KODE_GEJALA)]] = Field(
        default_factory=list, max_length=70
    )
    jumlah_verifikasi: int = Field(default=0, ge=0, le=2)


class ChatIn(BaseModel):
    pesan: str = Field(max_length=1000)
    state: ChatStateModel | None = None
    pakai_llm: bool = False  # opt-in eksplisit pengguna (K1, T-016)


class ChatOut(BaseModel):
    balasan: str
    state: ChatStateModel
    hasil: list[HasilOut] = Field(default_factory=list)
    krisis: KrisisOut | None = None


class HealthOut(BaseModel):
    status: str
    diagnosa: int
    gejala: int
    kata_kunci: int
