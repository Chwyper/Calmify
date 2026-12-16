"""Lapisan krisis (T-001). Titik awal = kata kunci G71 BAWAAN (bukan auto-seed). Perluasan butuh tinjauan klinis."""

import pytest

from calmify.safety import FRASA_G71, deteksi_krisis


def _g71_phrases():
    from calmify import config
    from calmify.kb import load_kb

    kb = load_kb(config.data_dir())
    return sorted(k.kata for k in kb.keywords["P12"].gejala["G71"] if k.asal != "tidak_terlacak")


def test_phrase_list_matches_builtin_keywords():
    """safety tidak boleh mengimpor kb, jadi salinan frasa dijaga oleh tes ini."""
    assert sorted(FRASA_G71) == _g71_phrases()


def test_empty_text_is_not_a_crisis():
    assert deteksi_krisis("") is None


@pytest.mark.parametrize("phrase", _g71_phrases())
def test_builtin_g71_keywords_trigger_escalation_to_p12(phrase):
    signal = deteksi_krisis(f"akhir-akhir ini saya {phrase}")
    assert signal is not None
    assert signal.diagnosa == "P12"


@pytest.mark.parametrize(
    "kalimat",
    [
        "capek kerja",
        "mati lampu",
        "pengen makan",
        "saya capek banget hari ini",
        "hidup saya susah akhir-akhir ini",
        "bunuh waktu dengan membaca",
    ],
)
def test_ordinary_sentences_do_not_trigger(kalimat):
    assert deteksi_krisis(kalimat) is None
