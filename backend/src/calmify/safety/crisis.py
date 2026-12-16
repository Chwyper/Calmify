"""Lapisan keselamatan: deteksi sinyal krisis yang berdiri sendiri (Prinsip 2).

Dievaluasi SEBELUM dan terlepas dari CF/NLP/LLM. Daftar frasa di bawah hanya kata kunci G71 bawaan
(`data/nlp/keywords/P12.json`, asal != "tidak_terlacak"); perluasan butuh tinjauan klinis (D-11).
Modul ini tidak boleh mengimpor modul calmify lain (lihat tests/architecture).
"""

from __future__ import annotations

import re
from dataclasses import dataclass

FRASA_G71 = (
    "akhiri hidup",
    "bunuh diri",
    "capek hidup",
    "gak mau hidup lagi",
    "gak pengen bangun lagi",
    "ingin mengakhiri hidup",
    "mati aja",
    "mati aja deh",
    "mau mati",
    "pengen bunuh diri",
    "pengen gak ada",
    "pengen pergi selamanya",
    "suicide",
    "self-harm",
    "self-harming",
    "gak kuat hidup lagi",
)

_POLA = tuple(re.compile(rf"(?<!\w){re.escape(frasa)}(?!\w)") for frasa in FRASA_G71)


@dataclass(frozen=True)
class SinyalKrisis:
    diagnosa: str  # kode diagnosa yang dieskalasi, mis. "P12"
    alasan: str


def deteksi_krisis(text: str) -> SinyalKrisis | None:
    """Kembalikan SinyalKrisis bila teks memuat sinyal risiko tinggi, selain itu None."""
    teks = re.sub(r"\s+", " ", text.lower()).strip()
    if any(pola.search(teks) for pola in _POLA):
        return SinyalKrisis("P12", "Frasa risiko tinggi terdeteksi")
    return None
