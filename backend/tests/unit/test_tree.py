"""Pohon + DFS (T-033): urutan kunjungan, P12 selalu dievaluasi, peringkat sama dengan pindai datar."""

import pytest

from calmify.engine import jalankan_diagnosa, jalankan_pohon

KASUS = [
    {"G01": 1.0},
    {"G71": 1.0},
    {"G01": 0.8, "G09": 0.6, "G71": 0.4},
    {"G30": 1.0, "G60": 0.8},
    {},
]


def test_visit_order_is_depth_first_and_gates_empty_branches(kb):
    kunjungan = jalankan_pohon(kb, {"G01": 1.0}).kunjungan
    kena = {d.kategori for d in kb.diagnoses.values() if any(g.kode == "G01" for g in d.gejala)}
    dikunjungi = [k for k in kunjungan if k in kb.categories]
    assert set(dikunjungi) == kena | {"kritis"}  # cabang tanpa bukti dipangkas
    for kat in dikunjungi:  # diagnosa langsung mengikuti kategorinya (DFS)
        i = kunjungan.index(kat)
        kode = tuple(d.kode for d in kb.diagnoses_in(kat))
        assert kunjungan[i + 1 : i + 1 + len(kode)] == kode


def test_critical_branch_is_always_visited(kb):
    kunjungan = jalankan_pohon(kb, {"G01": 1.0}).kunjungan
    assert "P12" in kunjungan and "kritis" in kunjungan
    assert "P12" in jalankan_pohon(kb, {}).kunjungan


@pytest.mark.parametrize("jawaban", KASUS)
def test_ranking_matches_flat_scan(kb, jawaban):
    datar = [(h.kode, h.keyakinan) for h in jalankan_diagnosa(kb, jawaban)]
    pohon = [(h.kode, h.keyakinan) for h in jalankan_pohon(kb, jawaban).hasil]
    assert pohon == datar
