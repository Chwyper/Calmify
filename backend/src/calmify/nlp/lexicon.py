"""Ekstraktor berbasis kamus kata kunci (port dari nlp_engine.py lama). BELUM DIPORT.

Tugas: T-010 di .agents/docs/task.md. Perilaku yang wajib dipertahankan dan diperbaiki tercantum di
backend/tests/data/nlp_scenarios.json (30 skenario lama) dan tes xfail di tests/nlp/.
"""

from __future__ import annotations


class LexiconExtractor:
    def __init__(self, keywords_dir: str | None = None) -> None:
        self.keywords_dir = keywords_dir

    def extract(self, text: str) -> dict[str, float]:
        raise NotImplementedError("Port nlp_engine.py lama: lihat T-010")
