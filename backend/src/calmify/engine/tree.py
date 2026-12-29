"""Pohon Kategori -> Diagnosa -> Gejala dengan DFS dan gating (T-033, I1).

Gating (tanpa data mayor/minor, D-1 ditunda): kategori dilewati bila tidak ada satu pun gejalanya yang dijawab,
KECUALI kategori yang memuat diagnosa `kritis` (P12), yang selalu dikunjungi. Karena diagnosa tanpa gejala
cocok memang tidak dikembalikan, peringkat identik dengan `jalankan_diagnosa` (pindai datar); yang bertambah
hanyalah jejak kunjungan.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass

from calmify.engine.inference import HasilDiagnosa, jalankan_diagnosa
from calmify.kb import KnowledgeBase


@dataclass(frozen=True)
class HasilPohon:
    hasil: list[HasilDiagnosa]
    kunjungan: tuple[str, ...]  # urutan DFS: id kategori lalu kode diagnosanya


def jalankan_pohon(kb: KnowledgeBase, user_inputs: Mapping[str, float]) -> HasilPohon:
    hasil: list[HasilDiagnosa] = []
    kunjungan: list[str] = []
    for kat in kb.categories:
        diagnosa = kb.diagnoses_in(kat)
        ada_bukti = any(user_inputs.get(g.kode, 0.0) > 0 for d in diagnosa for g in d.gejala)
        if not ada_bukti and not any(d.kritis for d in diagnosa):
            continue  # cabang dipangkas; P12 tidak pernah masuk cabang ini
        kunjungan.append(kat)
        for d in diagnosa:
            kunjungan.append(d.kode)
            hasil.extend(jalankan_diagnosa(kb, user_inputs, [d.kode]))
    return HasilPohon(sorted(hasil, key=lambda h: (-h.keyakinan, h.kode)), tuple(kunjungan))
