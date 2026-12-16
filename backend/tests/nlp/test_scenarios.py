"""30 skenario NLP dari sistem lama. Semua xfail(strict) sampai LexiconExtractor diport (T-010).

Alur kerja T-010: hapus marker xfail satu per satu seiring skenario lulus. Skenario yang memang belum lulus
(di sistem lama: 10, 11, 27 gagal) diganti menjadi xfail(raises=AssertionError) beserta alasannya, jangan dihapus.
"""

import json
from pathlib import Path

import pytest

from calmify.nlp import LexiconExtractor

SCENARIOS = json.loads(
    (Path(__file__).parent.parent / "data" / "nlp_scenarios.json").read_text(encoding="utf-8")
)

params = [
    pytest.param(
        s,
        id=f"S{s['id']:02d}-{s['nama'][:30]}",
        marks=pytest.mark.xfail(
            raises=NotImplementedError, strict=True, reason="T-010: LexiconExtractor belum diport"
        ),
    )
    for s in SCENARIOS
]


def test_scenario_file_is_complete():
    assert [s["id"] for s in SCENARIOS] == list(range(1, 31))


@pytest.mark.parametrize("scenario", params)
def test_scenario(scenario):
    detected = set(LexiconExtractor().extract(scenario["input"]))
    missing = set(scenario["harus_ada"]) - detected
    forbidden = set(scenario["tidak_boleh_ada"]) & detected
    assert not missing, f"gejala wajib tidak terdeteksi: {sorted(missing)}"
    assert not forbidden, f"gejala terlarang terdeteksi: {sorted(forbidden)}"
