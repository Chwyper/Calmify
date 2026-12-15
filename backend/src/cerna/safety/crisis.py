"""Lapisan keselamatan: deteksi sinyal krisis yang berdiri sendiri (Prinsip 2).

Dievaluasi SEBELUM dan terlepas dari CF/NLP/LLM. BELUM DIIMPLEMENTASI (T-001).
Daftar frasa dan kebijakan eskalasi harus ditinjau praktisi klinis; developer/agent tidak boleh
mengarang daftar tersebut tanpa sumber.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class SinyalKrisis:
    diagnosa: str  # kode diagnosa yang dieskalasi, mis. "P12"
    alasan: str


def deteksi_krisis(text: str) -> SinyalKrisis | None:
    """Kembalikan SinyalKrisis bila teks memuat sinyal risiko tinggi, selain itu None."""
    return None  # TODO T-001
