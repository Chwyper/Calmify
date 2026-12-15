"""Antarmuka ekstraktor gejala (Prinsip 3: pluggable).

Implementasi: `lexicon` (wajib, fallback), `embedding` (I4), `llm` (I6).
Kontrak: teks bebas -> {kode_gejala: cf_user dalam (0, 1]}. Gejala yang tidak terdeteksi tidak muncul.
"""

from __future__ import annotations

from typing import Protocol


class SymptomExtractor(Protocol):
    def extract(self, text: str) -> dict[str, float]: ...
