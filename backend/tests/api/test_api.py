def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "diagnosa": 12, "gejala": 70, "kata_kunci": 922}


def test_categories(client):
    r = client.get("/api/categories")
    assert r.status_code == 200
    counts = {c["id"]: c["jumlah_pertanyaan"] for c in r.json()}
    assert counts == {
        "mood": 24,
        "persepsi_diri": 18,
        "psikosis": 10,
        "sosial": 4,
        "perilaku": 9,
        "kritis": 5,
    }


def test_questions_sorted_by_code(client):
    r = client.get("/api/categories/kritis/questions")
    assert r.status_code == 200
    assert [q["kode"] for q in r.json()] == ["G71", "G72", "G73", "G74", "G75"]


def test_unknown_category_and_diagnosis_return_404(client):
    assert client.get("/api/categories/nope/questions").status_code == 404
    assert client.get("/api/diagnoses/P99").status_code == 404


def test_diagnosis_detail_has_contacts(client):
    r = client.get("/api/diagnoses/P12")
    assert r.status_code == 200
    body = r.json()
    assert body["urgensi"] == "critical" and body["kritis"] is True
    assert body["rekomendasi"]["hubungi"][0]["siapa"].startswith("119")


def test_diagnose_returns_sorted_results(client):
    r = client.post("/api/assessment/diagnose", json={"jawaban": {"G71": 1.0}})
    assert r.status_code == 200
    first = r.json()["hasil"][0]
    assert (first["kode"], first["keyakinan"], first["urgensi"]) == ("P12", 20.0, "critical")
    assert first["status"] == "rendah"
    assert len(first["trace"]) == 1
    assert first["trace"][0]["kode"] == "G71"
    assert first["trace"][0]["cf_user"] == 1.0
    assert first["trace"][0]["cf_gejala"] == first["trace"][0]["cf_pakar"]


def test_diagnose_category_scope(client):
    r = client.post(
        "/api/assessment/diagnose", json={"jawaban": {"G71": 1.0, "G11": 1.0}, "kategori": "kritis"}
    )
    assert [h["kode"] for h in r.json()["hasil"]] == ["P12"]


def test_diagnose_rejects_bad_input_with_422(client):
    # sistem lama menjawab 500 untuk input seperti ini
    assert (
        client.post("/api/assessment/diagnose", json={"jawaban": {"G99": 1.0}}).status_code == 422
    )
    assert client.post("/api/assessment/diagnose", json={"jawaban": {"X1": 1.0}}).status_code == 422
    assert (
        client.post("/api/assessment/diagnose", json={"jawaban": {"G01": 1.5}}).status_code == 422
    )
    assert (
        client.post("/api/assessment/diagnose", json={"jawaban": {"G01": "abc"}}).status_code == 422
    )


def test_diagnose_flags_crisis_even_when_p12_is_not_first(client):
    p01 = dict.fromkeys(["G01", "G02", "G03", "G04", "G09", "G10", "G11"], 0.8)
    r = client.post("/api/assessment/diagnose", json={"jawaban": {**p01, "G71": 1.0}})
    assert r.status_code == 200
    body = r.json()
    assert body["hasil"][0]["kode"] == "P01"
    assert any(h["kode"] == "P12" for h in body["hasil"])
    assert body["krisis"]["diagnosa"] == "P12"
    assert body["krisis"]["kontak"][0]["siapa"].startswith("119")


def test_diagnose_without_p12_symptom_has_no_crisis_marker(client):
    r = client.post("/api/assessment/diagnose", json={"jawaban": {"G01": 1.0}})
    assert r.status_code == 200
    assert r.json()["krisis"] is None


def test_diagnose_unknown_category_is_404(client):
    r = client.post("/api/assessment/diagnose", json={"jawaban": {"G01": 1.0}, "kategori": "nope"})
    assert r.status_code == 404


def test_chat_is_not_implemented_yet(client):
    """Kontrak sementara. T-020 mengganti tes ini."""
    assert client.post("/api/chat").status_code == 501
