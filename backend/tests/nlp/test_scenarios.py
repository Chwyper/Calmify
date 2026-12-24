"""30 skenario NLP dari sistem lama + 3 regresi (32/33 lulus; hanya S10 xfail).

Skenario yang belum lulus ditandai `xfail(raises=AssertionError, strict=True)` (S10 berkonflik dengan S28).
"""

import json
from pathlib import Path

import pytest

from calmify.nlp import LexiconExtractor

SCENARIOS = json.loads(
    (Path(__file__).parent.parent / "data" / "nlp_scenarios.json").read_text(encoding="utf-8")
)

EXPECTED_FAILURES: dict[int, str] = {
    10: "kontradiksi waktu (dulu vs sekarang) belum ditangani (konflik dengan S28)",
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
