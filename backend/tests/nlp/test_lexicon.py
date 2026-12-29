"""Unit test untuk LexiconExtractor (T-010)."""

from calmify.nlp import LexiconExtractor


def test_empty_and_whitespace_return_empty():
    ext = LexiconExtractor()
    assert ext.extract("") == {}
    assert ext.extract("   \n\t  ") == {}


def test_extracted_scores_are_within_valid_range():
    ext = LexiconExtractor()
    res = ext.extract("kepala pusing dan dada berdebar serta mual")
    assert res
    assert all(0.0 < v <= 1.0 for v in res.values())


def test_context_boundary_resets_negation():
    ext = LexiconExtractor()
    res = ext.extract("saya tidak pusing tapi dada berdebar")
    assert "G09" not in res
    assert "G02" in res


def test_repeated_letters_preserve_negation_and_detect_symptom():
    ext = LexiconExtractor()
    assert "G09" in ext.extract("pusinggggggg bangettt")
    assert "G09" not in ext.extract("saya nggakkk pusinggggggg")


def test_joined_compound_keyword_respects_negation():
    ext = LexiconExtractor()
    assert "G09" in ext.extract("sakitkepala banget")
    assert "G09" not in ext.extract("saya tidak sakitkepala")


def test_intensity_modifiers_are_monotonic_and_clause_scoped():
    ext = LexiconExtractor()
    rendah = ext.extract("kadang-kadang aku pusing")["G09"]
    default = ext.extract("aku pusing")["G09"]
    sedang = ext.extract("aku sering pusing")["G09"]
    tinggi = ext.extract("aku pusing banget")["G09"]
    parah = ext.extract("aku pusing terus-menerus")["G09"]
    assert rendah < default == sedang < tinggi < parah <= 1.0

    # modifier di klausa pertama tidak bocor ke klausa kedua
    pisah = ext.extract("kadang-kadang pusing dan tiap hari susah tidur")
    assert pisah["G09"] < pisah["G10"]
