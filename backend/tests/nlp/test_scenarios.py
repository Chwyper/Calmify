"""30 skenario NLP dari sistem lama (port T-010 pada `saka-nlp==0.3.1`: 27/33 lulus setelah T-011..T-013).

Skenario yang belum lulus pada port apa adanya ditandai `xfail(raises=AssertionError, strict=True)`
dengan alasan masing-masing (kontradiksi waktu, kata majemuk, spam huruf).
"""

import json
from pathlib import Path

import pytest

from calmify.nlp import LexiconExtractor

SCENARIOS = json.loads(
    (Path(__file__).parent.parent / "data" / "nlp_scenarios.json").read_text(encoding="utf-8")
)

EXPECTED_FAILURES: dict[int, str] = {
    10: "kontradiksi waktu (dulu vs sekarang) belum ditangani",
    11: "Kata majemuk tanpa spasi ('sakitkepala') belum dipisah di port legacy",
    27: "Spam huruf ('pusinggggggg') di bawah ambang fuzzy SequenceMatcher 0.75",
}


def _make_param(scenario: dict):
    sid = scenario["id"]
    marks = []
    if sid in EXPECTED_FAILURES:
        marks.append(
            pytest.mark.xfail(
                raises=AssertionError,
                strict=True,
                reason=EXPECTED_FAILURES[sid],
            )
        )
    return pytest.param(scenario, id=f"S{sid:02d}-{scenario['nama'][:30]}", marks=marks)


params = [_make_param(s) for s in SCENARIOS]


def test_scenario_file_is_complete():
    assert [s["id"] for s in SCENARIOS] == list(range(1, 34))


@pytest.mark.parametrize("scenario", params)
def test_scenario(scenario):
    detected = set(LexiconExtractor().extract(scenario["input"]))
    missing = set(scenario["harus_ada"]) - detected
    forbidden = set(scenario["tidak_boleh_ada"]) & detected
    assert not missing, f"gejala wajib tidak terdeteksi: {sorted(missing)}"
    assert not forbidden, f"gejala terlarang terdeteksi: {sorted(forbidden)}"
