"""Mesin inferensi. Fungsi murni di atas objek KB; tidak tahu HTTP, DB, maupun NLP.

Fase 0 = PERILAKU SISTEM LAMA (characterization): skor = CF_gabung x (cocok / total gejala).
Perilaku ini punya keterbatasan yang sudah terdokumentasi (lihat .agents/docs/reference/).
Mengubah rumus WAJIB disertai pembaruan tes golden dan architecture.md.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from dataclasses import dataclass

from calmify.engine.cf import combine_positive
from calmify.kb import KnowledgeBase


@dataclass(frozen=True)
class HasilDiagnosa:
    kode: str
    nama: str
    keyakinan: float  # persen, 0-100, dibulatkan 2 desimal
    gejala_cocok: int
    total_gejala: int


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
        cfs = []
        for g in d.gejala:
            cf_user = float(user_inputs.get(g.kode, 0.0))
            if cf_user > 0:
                cfs.append(g.cf_pakar * cf_user)
        if not cfs:
            continue
        rasio = len(cfs) / len(d.gejala)
        keyakinan = round(combine_positive(cfs) * rasio * 100, 2)
        hasil.append(HasilDiagnosa(d.kode, d.nama, keyakinan, len(cfs), len(d.gejala)))
    return sorted(hasil, key=lambda h: -h.keyakinan)
