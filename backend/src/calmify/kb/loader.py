"""Memuat dan memvalidasi KB dari berkas JSON. Tidak ada akses jaringan/DB."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

from pydantic import BaseModel, ValidationError

from calmify.kb.models import Diagnosa, KataKunciDiagnosa, Kategori, NlpRules


class KBError(ValueError):
    """KB tidak konsisten. Pesannya harus cukup jelas untuk dipakai di CI."""


@dataclass(frozen=True)
class Pertanyaan:
    kode: str
    nama: str


@dataclass
class KnowledgeBase:
    categories: dict[str, Kategori]
    diagnoses: dict[str, Diagnosa]
    keywords: dict[str, KataKunciDiagnosa] = field(default_factory=dict)
    nlp_rules: NlpRules = field(default_factory=NlpRules)

    @property
    def gejala_names(self) -> dict[str, str]:
        return {g.kode: g.nama for d in self.diagnoses.values() for g in d.gejala}

    def diagnoses_in(self, category_id: str) -> list[Diagnosa]:
        return [d for d in self.diagnoses.values() if d.kategori == category_id]

    def questions_for_category(self, category_id: str) -> list[Pertanyaan]:
        """Gabungan gejala unik semua diagnosa dalam kategori, urut kode (perilaku sama dengan sistem lama)."""
        names = {g.kode: g.nama for d in self.diagnoses_in(category_id) for g in d.gejala}
        return [Pertanyaan(k, names[k]) for k in sorted(names)]


def _read(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise KBError(f"Gagal membaca {path}: {exc}") from exc


def _parse(model: type[BaseModel], data: object, path: Path):
    try:
        return model.model_validate(data)
    except ValidationError as exc:
        raise KBError(f"{path.name}: data tidak valid: {exc}") from exc


def load_kb(data_dir: Path) -> KnowledgeBase:
    kb_dir = data_dir / "kb"
    categories_path = kb_dir / "categories.json"
    categories = {c["id"]: _parse(Kategori, c, categories_path) for c in _read(categories_path)}

    diagnoses: dict[str, Diagnosa] = {}
    for path in sorted((kb_dir / "diagnoses").glob("P*.json")):
        d = _parse(Diagnosa, _read(path), path)
        if path.stem != d.kode:
            raise KBError(f"{path.name}: nama berkas harus sama dengan kode '{d.kode}'")
        diagnoses[d.kode] = d

    keywords: dict[str, KataKunciDiagnosa] = {}
    for path in sorted((data_dir / "nlp" / "keywords").glob("P*.json")):
        k = _parse(KataKunciDiagnosa, _read(path), path)
        if path.stem != k.diagnosa:
            raise KBError(f"{path.name}: nama berkas harus sama dengan diagnosa '{k.diagnosa}'")
        keywords[k.diagnosa] = k

    rules_path = data_dir / "nlp" / "rules.json"
    nlp_rules = (
        _parse(NlpRules, _read(rules_path), rules_path) if rules_path.exists() else NlpRules()
    )

    kb = KnowledgeBase(
        categories=categories, diagnoses=diagnoses, keywords=keywords, nlp_rules=nlp_rules
    )
    validate(kb)
    return kb


def validate(kb: KnowledgeBase) -> None:
    errors: list[str] = []
    names: dict[str, str] = {}

    for d in kb.diagnoses.values():
        if d.kategori not in kb.categories:
            errors.append(f"{d.kode}: kategori '{d.kategori}' tidak ada di categories.json")
        codes = [g.kode for g in d.gejala]
        if len(codes) != len(set(codes)):
            errors.append(f"{d.kode}: kode gejala ganda")
        for g in d.gejala:
            if names.setdefault(g.kode, g.nama) != g.nama:
                errors.append(
                    f"{g.kode}: nama gejala berbeda antar diagnosa ('{names[g.kode]}' vs '{g.nama}')"
                )
            if g.cf_pakar <= 0:
                errors.append(
                    f"{d.kode}/{g.kode}: cf_pakar harus > 0 (bukti negatif belum diimplementasikan, T-032)"
                )
        mayor = sum(1 for g in d.gejala if g.tipe == "mayor")
        if d.min_mayor is not None and d.min_mayor > mayor:
            errors.append(
                f"{d.kode}: min_mayor={d.min_mayor} melebihi jumlah gejala mayor ({mayor})"
            )

    for code, kw in kb.keywords.items():
        if code not in kb.diagnoses:
            errors.append(f"keywords/{code}.json: diagnosa tidak ada")
            continue
        valid = {g.kode for g in kb.diagnoses[code].gejala}
        for g in kw.gejala:
            if g not in valid:
                errors.append(f"keywords/{code}.json: gejala {g} bukan milik {code}")

    for code in sorted(set(kb.diagnoses) - set(kb.keywords)):
        errors.append(f"keywords/{code}.json: tidak ada")

    if errors:
        raise KBError("KB tidak valid:\n- " + "\n- ".join(errors))
