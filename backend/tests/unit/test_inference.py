"""Unit test untuk trace dan status kualitatif pada mesin inferensi (T-030)."""

from calmify.engine import jalankan_diagnosa, status_kualitatif


def test_status_kualitatif_thresholds():
    assert status_kualitatif(0.0) == "rendah"
    assert status_kualitatif(39.99) == "rendah"
    assert status_kualitatif(40.0) == "sedang"
    assert status_kualitatif(69.99) == "sedang"
    assert status_kualitatif(70.0) == "tinggi"
    assert status_kualitatif(100.0) == "tinggi"


def test_inference_populates_trace_and_status(kb):
    hasil = jalankan_diagnosa(kb, {"G11": 0.8, "G10": 0.6, "G09": 0.0})
    p01 = next(h for h in hasil if h.kode == "P01")
    assert p01.status == status_kualitatif(p01.keyakinan)
    assert [t.kode for t in p01.trace] == ["G10", "G11"]
    g10, g11 = p01.trace
    assert g10.cf_user == 0.6
    assert g10.cf_gejala == round(g10.cf_pakar * 0.6, 4)
    assert g11.cf_user == 0.8
    assert g11.cf_gejala == round(g11.cf_pakar * 0.8, 4)
