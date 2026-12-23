"""Mesin inferensi. Fungsi murni di atas objek KB; tidak tahu HTTP, DB, maupun NLP.

Fase 0 = PERILAKU SISTEM LAMA (characterization): skor = CF_gabung x (cocok / total gejala).
Perilaku ini punya keterbatasan yang sudah terdokumentasi (lihat .agents/docs/reference/).
Mengubah rumus WAJIB disertai pembaruan tes golden dan architecture.md.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from typing import Literal

from calmify.engine.cf import combine_positive
from calmify.kb import KnowledgeBase

StatusKualitatif = Literal["rendah", "sedang", "tinggi"]


@dataclass(frozen=True)
class GejalaKontribusi:
    kode: str
    nama: str
    cf_pakar: float
    cf_user: float
    cf_gejala: float


@dataclass(frozen=True)
class HasilDiagnosa:
    kode: str
    nama: str
    keyakinan: float  # persen, 0-100, dibulatkan 2 desimal
    gejala_cocok: int
    total_gejala: int
    status: StatusKualitatif
    trace: tuple[GejalaKontribusi, ...]


def status_kualitatif(keyakinan: float) -> StatusKualitatif:
    """Kelompokkan skor keyakinan (0-100): >=70 tinggi, 40-69.99 sedang, <40 rendah."""
    if keyakinan >= 70.0:
        return "tinggi"
    if keyakinan >= 40.0:
        return "sedang"
    return "rendah"


def jalankan_diagnosa(
    kb: KnowledgeBase,
    user_inputs: Mapping[str, float],
    kode_diagnosa: Iterable[str] | None = None,
) -> list[HasilDiagnosa]:
    """Hitung keyakinan tiap diagnosa. Hanya diagnosa dengan >= 1 gejala cocok yang dikembalikan.

    Hasil diurutkan menurun menurut keyakinan (stabil: urutan kode untuk skor sama).
    """
    scope = set(kode_diagnosa) if kode_diagnosa is not None else None
    hasil: list[HasilDiagnosa] = []
    for d in kb.diagnoses.values():
        if scope is not None and d.kode not in scope:
            continue
        cfs: list[float] = []
        trace: list[GejalaKontribusi] = []
        for g in d.gejala:
            cf_user = float(user_inputs.get(g.kode, 0.0))
            if cf_user > 0:
                cf_gejala = g.cf_pakar * cf_user
                cfs.append(cf_gejala)
                trace.append(
                    GejalaKontribusi(
                        kode=g.kode,
                        nama=g.nama,
                        cf_pakar=g.cf_pakar,
                        cf_user=cf_user,
                        cf_gejala=round(cf_gejala, 4),
                    )
                )
        if not cfs:
            continue
        rasio = len(cfs) / len(d.gejala)
        keyakinan = round(combine_positive(cfs) * rasio * 100, 2)
        hasil.append(
            HasilDiagnosa(
                kode=d.kode,
                nama=d.nama,
                keyakinan=keyakinan,
                gejala_cocok=len(cfs),
                total_gejala=len(d.gejala),
                status=status_kualitatif(keyakinan),
                trace=tuple(trace),
            )
        )
    return sorted(hasil, key=lambda h: -h.keyakinan)
