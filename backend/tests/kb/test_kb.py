import json
import shutil
from pathlib import Path

import pytest

from calmify import config
from calmify.kb import KBError, load_kb


def test_counts_match_legacy(kb):
    assert len(kb.categories) == 6
    assert len(kb.diagnoses) == 12
    assert len(kb.gejala_names) == 70
    assert sum(len(v) for k in kb.keywords.values() for v in k.gejala.values()) == 922


def test_question_counts_per_category(kb):
    got = {c: len(kb.questions_for_category(c)) for c in kb.categories}
    assert got == {
        "mood": 24,
        "persepsi_diri": 18,
        "psikosis": 10,
        "sosial": 4,
        "perilaku": 9,
        "kritis": 5,
    }


def test_each_symptom_belongs_to_one_diagnosis(kb):
    """Karakterisasi KB bawaan (K2). Bila KB sengaja diubah agar ada gejala bersama, ubah tes ini (lihat I7)."""
    owners: dict[str, list[str]] = {}
    for d in kb.diagnoses.values():
        for g in d.gejala:
            owners.setdefault(g.kode, []).append(d.kode)
    assert all(len(v) == 1 for v in owners.values())


def test_expert_weights_are_the_original_values(kb):
    values = [g.cf_pakar for d in kb.diagnoses.values() for g in d.gejala]
    assert min(values) == 0.86
    assert max(values) == 1.0


def test_crisis_diagnosis_is_flagged(kb):
    p12 = kb.diagnoses["P12"]
    assert p12.kritis is True
    assert p12.urgensi == "critical"
    assert [d.kode for d in kb.diagnoses.values() if d.kritis] == ["P12"]


def test_p12_emergency_contacts_regression_s1(kb):
    """S1: DB lama menimpa kontak P12 dengan layanan non-darurat. Data baru harus memuat 119 ext 8 dan IGD."""
    names = [k.siapa for k in kb.diagnoses["P12"].rekomendasi.hubungi]
    assert names[0].startswith("119")
    assert any("IGD" in n for n in names)


def test_no_clinical_value_is_marked_validated(kb):
    """K2: tidak ada sumber baru, jadi tidak ada nilai yang boleh berstatus 'tervalidasi'."""
    for d in kb.diagnoses.values():
        assert d.status_verifikasi == "belum_tervalidasi"
        assert all(g.status_verifikasi == "belum_tervalidasi" for g in d.gejala)


# ---- validator: salin data ke tmp lalu rusak satu hal
@pytest.fixture
def data_copy(tmp_path: Path) -> Path:
    dst = tmp_path / "data"
    shutil.copytree(config.data_dir(), dst)
    return dst


def _edit(path: Path, fn):
    obj = json.loads(path.read_text(encoding="utf-8"))
    fn(obj)
    path.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")


def test_unknown_category_is_rejected(data_copy):
    _edit(data_copy / "kb/diagnoses/P01.json", lambda o: o.update(kategori="tidak_ada"))
    with pytest.raises(KBError, match="kategori 'tidak_ada'"):
        load_kb(data_copy)


def test_duplicate_symptom_code_is_rejected(data_copy):
    _edit(data_copy / "kb/diagnoses/P01.json", lambda o: o["gejala"].append(dict(o["gejala"][0])))
    with pytest.raises(KBError, match="kode gejala ganda"):
        load_kb(data_copy)


def test_min_mayor_above_mayor_count_is_rejected(data_copy):
    _edit(data_copy / "kb/diagnoses/P01.json", lambda o: o.update(min_mayor=2))
    with pytest.raises(KBError, match="min_mayor"):
        load_kb(data_copy)


def test_filename_must_match_code(data_copy):
    (data_copy / "kb/diagnoses/P01.json").rename(data_copy / "kb/diagnoses/P99.json")
    with pytest.raises(KBError, match="nama berkas"):
        load_kb(data_copy)


def test_keyword_for_foreign_symptom_is_rejected(data_copy):
    _edit(
        data_copy / "nlp/keywords/P01.json",
        lambda o: o["gejala"].update(G71=[{"kata": "x", "bobot": 0.5, "asal": "t"}]),
    )
    with pytest.raises(KBError, match="bukan milik P01"):
        load_kb(data_copy)


@pytest.mark.parametrize("nilai", [0.0, -0.5])
def test_non_positive_expert_weight_is_rejected(data_copy, nilai):
    _edit(data_copy / "kb/diagnoses/P01.json", lambda o: o["gejala"][0].update(cf_pakar=nilai))
    with pytest.raises(KBError, match="cf_pakar harus > 0"):
        load_kb(data_copy)


def test_invalid_field_type_names_the_file(data_copy):
    _edit(data_copy / "kb/diagnoses/P03.json", lambda o: o["gejala"][0].update(cf_pakar="abc"))
    with pytest.raises(KBError, match="P03.json"):
        load_kb(data_copy)


def test_keyword_filename_must_match_diagnosa(data_copy):
    (data_copy / "nlp/keywords/P01.json").rename(data_copy / "nlp/keywords/P99.json")
    with pytest.raises(KBError, match="nama berkas harus sama dengan diagnosa"):
        load_kb(data_copy)


def test_missing_keyword_file_is_rejected(data_copy):
    (data_copy / "nlp/keywords/P01.json").unlink()
    with pytest.raises(KBError, match="keywords/P01.json"):
        load_kb(data_copy)
