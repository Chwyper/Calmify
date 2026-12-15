"""Lapisan krisis (T-001). Titik awal = kata kunci G71 BAWAAN (bukan auto-seed). Perluasan butuh tinjauan klinis."""

import pytest

from cerna.safety import deteksi_krisis


def _g71_phrases():
    from cerna import config
    from cerna.kb import load_kb

    kb = load_kb(config.data_dir())
    return sorted(k.kata for k in kb.keywords["P12"].gejala["G71"] if k.asal != "tidak_terlacak")


def test_empty_text_is_not_a_crisis():
    assert deteksi_krisis("") is None


@pytest.mark.xfail(
    raises=AssertionError, strict=True, reason="T-001: deteksi krisis belum diimplementasi"
)
@pytest.mark.parametrize("phrase", _g71_phrases())
def test_builtin_g71_keywords_trigger_escalation_to_p12(phrase):
    signal = deteksi_krisis(f"akhir-akhir ini saya {phrase}")
    assert signal is not None
    assert signal.diagnosa == "P12"
