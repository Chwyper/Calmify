"""State machine chatbot (T-020), dites tanpa HTTP dengan ekstraktor palsu."""

import pytest

from calmify.dialog import ChatState, langkah
from calmify.dialog import chat as dlg


class FakeExtractor:
    def __init__(self, hasil: dict[str, float]):
        self.hasil = hasil

    def extract(self, text: str) -> dict[str, float]:
        return dict(self.hasil)


KOSONG = FakeExtractor({})
P01 = dict.fromkeys(["G01", "G02", "G03", "G04", "G09", "G10", "G11"], 0.8)


def test_empty_message_asks_for_story(kb):
    assert langkah(ChatState(), "   ", kb, KOSONG).teks == dlg.MINTA_CERITA


def test_greeting_and_unrecognised_text(kb):
    assert langkah(ChatState(), "halo", kb, KOSONG).teks == dlg.SAPAAN
    assert langkah(ChatState(), "bla bla bla bla bla bla bla bla bla", kb, KOSONG).teks == (
        dlg.BELUM_MENANGKAP
    )


def test_one_symptom_triggers_verification_question(kb):
    b = langkah(ChatState(), "pusing", kb, FakeExtractor({"G09": 0.85}))
    assert b.hasil == () and b.state.menunggu and b.state.jumlah_verifikasi == 1
    assert b.teks.startswith("Apakah kamu juga mengalami:")


def test_yes_adds_symptom_with_fixed_cf_and_no_is_ignored(kb):
    tanya = langkah(ChatState(), "pusing", kb, FakeExtractor({"G09": 0.85})).state
    ya = langkah(tanya, "iya", kb, KOSONG).state
    assert ya.gejala[tanya.menunggu] == dlg.CF_YA
    tidak = langkah(tanya, "nggak", kb, KOSONG).state
    assert tanya.menunggu not in tidak.gejala


def test_verification_is_capped_then_final_result_clears_memory(kb):
    state = ChatState()
    state = langkah(state, "pusing", kb, FakeExtractor({"G09": 0.85})).state
    state = langkah(state, "tidak", kb, KOSONG).state
    b = langkah(state, "tidak", kb, KOSONG)
    assert b.state == ChatState() and len(b.hasil) == 1  # N6: memori kosong setelah hasil final
    assert b.state.jumlah_verifikasi == 0
    assert dlg.DISCLAIMER in b.teks


def test_free_text_while_waiting_cancels_confirmation(kb):
    tanya = langkah(ChatState(), "pusing", kb, FakeExtractor({"G09": 0.85})).state
    b = langkah(tanya, "aku juga susah tidur banget", kb, FakeExtractor({"G10": 0.9}))
    assert "G10" in b.state.gejala and b.state.menunggu != tanya.menunggu


def test_selesai_forces_final_result(kb):
    state = ChatState({"G09": 0.85})
    b = langkah(state, "sudah cukup", kb, KOSONG)
    assert len(b.hasil) == 1 and b.state == ChatState()


@pytest.mark.parametrize("kalimat", ["aku pengen bunuh diri", "kadang mau mati aja"])
def test_crisis_signal_skips_questions_and_flags_crisis(kb, kalimat):
    b = langkah(ChatState(), kalimat, kb, KOSONG)  # tanpa bantuan NLP sama sekali
    assert b.krisis and b.hasil == () and b.teks == dlg.KRISIS


def test_crisis_signal_while_waiting_for_confirmation(kb):
    tanya = langkah(ChatState(), "pusing", kb, FakeExtractor({"G09": 0.85})).state
    b = langkah(tanya, "mau mati", kb, KOSONG)
    assert b.krisis and b.state.menunggu is None


def test_verification_picks_largest_gain_among_top3_deterministically(kb):
    from calmify.engine import jalankan_diagnosa

    gejala = {"G09": 0.85}
    hasil = jalankan_diagnosa(kb, gejala)
    pilihan = dlg._pilih_pertanyaan(kb, hasil, gejala, ())
    assert pilihan is not None and pilihan.kode not in gejala
    assert dlg._pilih_pertanyaan(kb, hasil, gejala, ()) == pilihan  # deterministik

    def gain(h, g):
        baru = jalankan_diagnosa(kb, {**gejala, g.kode: dlg.CF_YA}, [h.kode])
        return baru[0].keyakinan - h.keyakinan

    terbaik = max(
        gain(h, g) for h in hasil[:3] for g in kb.diagnoses[h.kode].gejala if g.kode not in gejala
    )
    assert (
        max(gain(h, pilihan) for h in hasil[:3] if pilihan in kb.diagnoses[h.kode].gejala)
        == terbaik
    )
    assert dlg._pilih_pertanyaan(kb, hasil, gejala, (pilihan.kode,)) != pilihan  # tidak mengulang


def test_p12_is_not_hidden_behind_top1(kb):
    b = langkah(ChatState(), "curhat", kb, FakeExtractor({**P01, "G71": 1.0}))
    assert b.hasil[0].kode == "P01"
    assert "P12" in [h.kode for h in b.hasil] and b.krisis
