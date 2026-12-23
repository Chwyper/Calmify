"""Ekstraktor berbasis kamus kata kunci (port dari nlp_engine.py lama, T-010)."""

from __future__ import annotations

import os
import re
from difflib import SequenceMatcher
from pathlib import Path

import saka

from calmify.kb.loader import KnowledgeBase, load_kb

_FUZZY_THRESHOLD = 0.75
_MIN_FUZZY_TOKEN_LEN = 5
_MIN_JOINED_PHRASE_LEN = 7
_REPEAT_CHAR_RE = re.compile(r"([a-z])\1{2,}")


def _default_data_dir() -> Path:
    env = os.environ.get("CALMIFY_DATA_DIR")
    return Path(env) if env else Path(__file__).resolve().parents[4] / "data"


class LexiconExtractor:
    """Ekstraktor gejala berbasis kamus kata kunci, akar kata `saka-nlp`, fuzzy match, dan negasi konteks."""

    def __init__(
        self,
        keywords_dir: str | Path | None = None,
        *,
        kb: KnowledgeBase | None = None,
    ) -> None:
        self.keywords_dir = str(keywords_dir) if keywords_dir is not None else None
        if kb is None:
            if keywords_dir is not None:
                p = Path(keywords_dir)
                data_dir = p.parent.parent if p.name == "keywords" else p
            else:
                data_dir = _default_data_dir()
            kb = load_kb(data_dir)

        self._negasi = {w.lower() for w in kb.nlp_rules.negasi}
        self._batas_konteks = {w.lower() for w in kb.nlp_rules.batas_konteks}
        self._intensitas_default = kb.nlp_rules.intensitas_default
        # sertakan bentuk hasil saka.normalize (mis. "terus-menerus" -> "terus - menerus")
        self._modifier_patterns = [
            (re.compile(rf"(?<!\w){re.escape(varian)}(?!\w)"), nilai)
            for frasa, nilai in sorted(
                kb.nlp_rules.modifier_intensitas.items(),
                key=lambda kv: -len(kv[0]),
            )
            for varian in dict.fromkeys((frasa.lower(), saka.normalize(frasa.lower())))
        ]
        self._stopwords = {w.lower() for w in saka.get_stopwords("id")}

        self._all_entries: list[tuple[str, str, float, re.Pattern[str]]] = []
        self._single_word_map: dict[str, list[tuple[str, float]]] = {}
        self._single_word_entries: list[tuple[str, str, float]] = []
        raw_joined: dict[str, str] = {}

        for kw_diag in kb.keywords.values():
            for kode_gejala, items in kw_diag.gejala.items():
                for item in items:
                    kata = item.kata.lower().strip()
                    if not kata:
                        continue
                    pattern = re.compile(rf"(?<!\w){re.escape(kata)}(?!\w)")
                    self._all_entries.append((kode_gejala, kata, item.bobot, pattern))
                    if " " not in kata:
                        self._single_word_map.setdefault(kata, []).append((kode_gejala, item.bobot))
                        # kata kunci pendek ("sua") terlalu longgar untuk fuzzy
                        if len(kata) >= _MIN_FUZZY_TOKEN_LEN:
                            self._single_word_entries.append((kode_gejala, kata, item.bobot))
                    else:
                        parts = kata.split()
                        if len(parts) == 2 and all(p.isalpha() for p in parts):
                            joined = "".join(parts)
                            if len(joined) >= _MIN_JOINED_PHRASE_LEN:
                                raw_joined.setdefault(joined, " ".join(parts))

        self._joined_phrases = {
            j: p for j, p in raw_joined.items() if j not in self._single_word_map
        }
        self._joined_pattern = (
            re.compile(
                r"(?<!\w)(" + "|".join(re.escape(j) for j in self._joined_phrases) + r")(?!\w)"
            )
            if self._joined_phrases
            else None
        )

    def _is_negated_in_context(self, teks: str, pos: int) -> bool:
        # tanda baca dipisah dari kata supaya jadi batas konteks walau menempel ("pusing.")
        words = re.findall(r"[.,?!;]|[^\s.,?!;]+", teks[:pos])
        for word in reversed(words):
            if word in self._batas_konteks:
                return False
            if word in self._negasi:
                return True
        return False

    def _intensitas_klausa(self, teks: str, pos: int) -> float:
        """Skala intensitas (T-015, D-3) dalam klausa yang memuat `pos`; default bila tidak ada modifier."""
        if not self._modifier_patterns:
            return self._intensitas_default
        mulai, akhir = 0, len(teks)
        for m in re.finditer(r"[.,?!;]|[^\s.,?!;]+", teks):
            if m.group(0) not in self._batas_konteks:
                continue
            if m.end() <= pos:
                mulai = m.end()
            elif m.start() >= pos:
                akhir = m.start()
                break
        klausa = teks[mulai:akhir]
        cocok = [nilai for pola, nilai in self._modifier_patterns if pola.search(klausa)]
        return max(cocok) if cocok else self._intensitas_default

    def extract(self, text: str) -> dict[str, float]:
        """Ekstrak kode gejala dan CF_user dari teks bebas bahasa Indonesia."""
        if not text or not text.strip():
            return {}

        # S27: rapatkan pengulangan huruf >=3x sebelum normalisasi; S11: pisah frasa 2-kata KB menempel
        teks_norm = saka.normalize(_REPEAT_CHAR_RE.sub(r"\1", text.lower()))
        if self._joined_pattern is not None:
            teks_norm = self._joined_pattern.sub(
                lambda m: self._joined_phrases[m.group(0)], teks_norm
            )
        detected: dict[str, float] = {}

        # Tahap A: pencocokan frasa utuh berbatas kata
        for kode, _kata, bobot, pattern in self._all_entries:
            for match in pattern.finditer(teks_norm):
                if not self._is_negated_in_context(teks_norm, match.start()):
                    cf = round(bobot * self._intensitas_klausa(teks_norm, match.start()), 4)
                    detected[kode] = max(detected.get(kode, 0.0), cf)

        # Tahap B: per token (stopword, akar kata, exact lalu fuzzy)
        tokens = saka.tokenize(teks_norm)
        cursor = 0
        for token in tokens:
            idx = teks_norm.find(token, cursor)
            if idx != -1:
                pos = idx
                cursor = idx + len(token)
            else:
                pos = cursor

            tok = token.lower()
            if not tok.isalnum() or tok in self._stopwords:
                continue
            if self._is_negated_in_context(teks_norm, pos):
                continue

            intensitas = self._intensitas_klausa(teks_norm, pos)
            analysis = saka.analyze(tok)
            akar = (analysis.get("root") if isinstance(analysis, dict) else None) or tok

            matched_exact = False
            for candidate in dict.fromkeys((tok, akar)):
                hits = self._single_word_map.get(candidate)
                if hits:
                    matched_exact = True
                    for kode, bobot in hits:
                        cf = round(bobot * intensitas, 4)
                        detected[kode] = max(detected.get(kode, 0.0), cf)

            if matched_exact:
                continue

            if len(tok) >= _MIN_FUZZY_TOKEN_LEN:
                for kode, kata, bobot in self._single_word_entries:
                    ratio = SequenceMatcher(None, tok, kata).ratio()
                    if ratio >= _FUZZY_THRESHOLD:
                        cf = round(bobot * ratio * intensitas, 4)
                        detected[kode] = max(detected.get(kode, 0.0), cf)

        return detected
