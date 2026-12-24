"""State machine chatbot (T-020). Fungsi murni tanpa HTTP: `langkah(state, pesan, kb, extractor)`.

Perilaku mengikuti sistem lama (reference/CALMIFY_PROJECT_CONTEXT.md Bagian 10), dengan perbaikan:
- deteksi krisis berjalan pertama pada teks asli, menutup pertanyaan verifikasi, dan menandai `krisis` (T-002);
- P12 yang muncul selalu ikut di `hasil`, tidak tertutup top-1 (Prinsip 2);
- memori gejala dikosongkan setelah hasil final (N6);
- state dibawa klien (D-8), jadi server tidak menyimpan apa pun dan tidak mencatat teks pengguna.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from calmify.engine import HasilDiagnosa, jalankan_diagnosa
from calmify.kb import KnowledgeBase
from calmify.nlp import Normalizer, SymptomExtractor
from calmify.safety import deteksi_krisis

CF_YA = 0.8  # jawaban "ya" pada verifikasi = CF_user 0,8 (perilaku lama)
AMBANG_KEYAKINAN = 85.0  # di bawah ini (atau < MIN_COCOK gejala) sistem bertanya dulu
MIN_COCOK = 3
MAKS_VERIFIKASI = 2

_YA = {"ya", "iya", "y", "benar", "betul", "sering", "banget", "hooh"}
_TIDAK = {"tidak", "enggak", "nggak", "bukan", "tdk", "gak", "jarang", "ngga"}
_SELESAI = {"sudah", "udah", "cukup", "selesai"}
_SAPAAN = {
    "halo",
    "hai",
    "hi",
    "hello",
    "pagi",
    "siang",
    "sore",
    "malam",
    "selamat",
    "assalamualaikum",
}

MINTA_CERITA = "Ceritakan dulu apa yang sedang kamu rasakan, ya."
SAPAAN = "Halo! Aku Calmify. Ceritakan apa yang sedang kamu rasakan, aku akan mendengarkan."
BELUM_MENANGKAP = "Aku belum menangkap gejalanya. Coba ceritakan dengan kata lain, misalnya apa yang kamu rasakan di tubuh atau pikiranmu."
DICATAT = 'Oke, aku catat. Ada keluhan lain? Bila sudah cukup, ketik "selesai".'
TERLALU_UMUM = "Gejalanya masih terlalu umum. Ceritakan lebih banyak tentang yang kamu rasakan."
KRISIS = (
    "Terima kasih sudah bercerita. Yang kamu rasakan penting dan kamu tidak sendirian. "
    "Mohon segera hubungi bantuan darurat pada kontak di bawah ini."
)
DISCLAIMER = "Ini hasil screening awal, bukan diagnosis medis."


@dataclass(frozen=True)
class ChatState:
    gejala: dict[str, float] = field(default_factory=dict)  # memori gejala (CF maksimum)
    menunggu: str | None = None  # kode gejala yang sedang dikonfirmasi
    sudah_ditanya: tuple[str, ...] = ()
    jumlah_verifikasi: int = 0


@dataclass(frozen=True)
class Balasan:
    teks: str
    state: ChatState
    hasil: tuple[HasilDiagnosa, ...] = ()  # top-1 (+ P12 bila muncul); kosong bila belum final
    krisis: bool = False  # sinyal krisis pada pesan ATAU P12 muncul, terlepas dari skor


def _jawaban(kata: list[str]) -> bool | None:
    """True = ya, False = tidak, None = bukan jawaban singkat."""
    if not kata or len(kata) > 3:
        return None
    ya, tidak = any(k in _YA for k in kata), any(k in _TIDAK for k in kata)
    return ya if ya != tidak else None


def _final(hasil: list[HasilDiagnosa], krisis: bool) -> Balasan:
    top = hasil[0]
    tampil = [top] + [h for h in hasil[1:] if h.kode == "P12"]
    teks = (
        f"Berdasarkan ceritamu, kemungkinan terbesar adalah {top.nama} "
        f"(keyakinan {top.keyakinan:g}%, tingkat {top.status}). {DISCLAIMER}"
    )
    if krisis:
        teks = f"{KRISIS}\n\n{teks}"
    return Balasan(teks, ChatState(), tuple(tampil), krisis)  # N6: memori dikosongkan


def _pilih_pertanyaan(
    kb: KnowledgeBase,
    hasil: list[HasilDiagnosa],
    gejala: dict[str, float],
    ditanya: tuple[str, ...],
):
    """T-021: gejala belum diketahui dengan kenaikan keyakinan terbesar bagi 3 kandidat teratas (I7)."""
    terbaik, gain_terbaik = None, 0.0
    for h in hasil[:3]:
        for g in kb.diagnoses[h.kode].gejala:
            if g.kode in gejala or g.kode in ditanya:
                continue
            baru = jalankan_diagnosa(kb, {**gejala, g.kode: CF_YA}, [h.kode])
            gain = baru[0].keyakinan - h.keyakinan
            if gain > gain_terbaik:  # strict: seri dimenangkan urutan peringkat, lalu urutan gejala
                terbaik, gain_terbaik = g, gain
    return terbaik


def langkah(
    state: ChatState,
    pesan: str,
    kb: KnowledgeBase,
    extractor: SymptomExtractor,
    normalizer: Normalizer | None = None,
) -> Balasan:
    sinyal = deteksi_krisis(pesan) is not None  # selalu pertama, pada teks asli, tanpa jaringan
    teks = pesan.strip()
    if not teks:
        return Balasan(MINTA_CERITA, state)

    kata = re.findall(r"[a-z]+", teks.lower())
    gejala = dict(state.gejala)
    dijawab = False
    if state.menunggu:
        jawab = _jawaban(kata)
        if jawab is not None:
            dijawab = True
            if jawab:
                gejala[state.menunggu] = CF_YA
    lanjut = ChatState(gejala, None, state.sudah_ditanya, state.jumlah_verifikasi)

    selesai = False
    if not dijawab:
        teks_bersih = normalizer.normalize(teks) if normalizer is not None else teks
        if teks_bersih != teks:
            sinyal = sinyal or (deteksi_krisis(teks_bersih) is not None)
        baru = extractor.extract(teks_bersih)
        for kode, cf in baru.items():
            gejala[kode] = max(gejala.get(kode, 0.0), cf)
        if not baru and not sinyal:
            if len(teks) < 30 and set(kata) <= _SAPAAN:
                return Balasan(SAPAAN, lanjut)
            selesai = bool(gejala and (set(kata) & _SELESAI or "itu saja" in teks.lower()))
            if not selesai:
                return Balasan(DICATAT if gejala else BELUM_MENANGKAP, lanjut)

    hasil = jalankan_diagnosa(kb, gejala)
    krisis = sinyal or any(h.kode == "P12" for h in hasil)
    if not hasil:
        return Balasan(KRISIS if krisis else TERLALU_UMUM, lanjut, (), krisis)

    top = hasil[0]
    perlu_tanya = top.keyakinan < AMBANG_KEYAKINAN or top.gejala_cocok < MIN_COCOK
    if perlu_tanya and not sinyal and not selesai and state.jumlah_verifikasi < MAKS_VERIFIKASI:
        kandidat = _pilih_pertanyaan(kb, hasil, gejala, state.sudah_ditanya)
        if kandidat:
            tanya = ChatState(
                gejala,
                kandidat.kode,
                (*state.sudah_ditanya, kandidat.kode),
                state.jumlah_verifikasi + 1,
            )
            return Balasan(
                f"Apakah kamu juga mengalami: {kandidat.nama}? (ya/tidak)", tanya, (), krisis
            )
    return _final(hasil, krisis)
