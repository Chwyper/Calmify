"""Characterization: hasil harus sama dengan sistem lama (engine.py + cerna.db).

Nilai di bawah diukur dengan menjalankan sistem lama (lihat .agents/docs/reference/, Bagian 8.2).
Jika rumus sengaja diubah (T-031/T-032), perbarui tes ini DAN architecture.md, bukan hanya salah satunya.
"""

import pytest

from calmify.engine import jalankan_diagnosa

P01_ALL = ["G01", "G02", "G03", "G04", "G09", "G10", "G11"]

CASES = [
    ("P01 satu gejala", {"G11": 1.0}, "P01", 14.0),
    ("P01 tiga gejala", {"G11": 1.0, "G10": 1.0, "G09": 1.0}, "P01", 42.85),
    ("P01 semua gejala 0.8", dict.fromkeys(P01_ALL, 0.8), "P01", 99.99),
    ("P12 satu gejala eksplisit", {"G71": 1.0}, "P12", 20.0),
    ("P12 tiga gejala", {"G71": 1.0, "G72": 1.0, "G73": 1.0}, "P12", 60.0),
]


@pytest.mark.parametrize(("name", "answers", "kode", "expected"), CASES, ids=[c[0] for c in CASES])
def test_matches_legacy_value(kb, name, answers, kode, expected):
    hasil = jalankan_diagnosa(kb, answers)
    assert [h.kode for h in hasil] == [kode]
    assert hasil[0].keyakinan == expected


def test_zero_answers_return_nothing(kb):
    assert jalankan_diagnosa(kb, {"G11": 0.0}) == []


def test_scope_filters_diagnoses(kb):
    hasil = jalankan_diagnosa(kb, {"G11": 1.0, "G71": 1.0}, ["P12"])
    assert [h.kode for h in hasil] == ["P12"]


def test_results_sorted_descending(kb):
    hasil = jalankan_diagnosa(kb, {"G11": 1.0, "G71": 1.0, "G72": 1.0, "G73": 1.0})
    scores = [h.keyakinan for h in hasil]
    assert scores == sorted(scores, reverse=True)
