"""Kontrak HTTP chat (T-020, T-002) dan kebijakan privasi log (T-003)."""

import ast
import logging
from pathlib import Path

import pytest

SRC = Path(__file__).resolve().parents[2] / "src" / "calmify"


def _chat(client, pesan, state=None):
    return client.post("/api/chat", json={"pesan": pesan, "state": state})


def test_chat_conversation_round_trip(client):
    r = _chat(client, "kepala pusing dan susah tidur")
    assert r.status_code == 200
    body = r.json()
    assert body["balasan"] and body["state"]["menunggu"] and body["krisis"] is None
    final = _chat(client, "sudah cukup", body["state"]).json()
    assert final["hasil"][0]["kode"] and final["state"]["gejala"] == {}


def test_chat_crisis_includes_p12_contacts_without_nlp_match(client):
    body = _chat(client, "aku pengen bunuh diri").json()
    assert body["krisis"]["diagnosa"] == "P12"
    assert body["krisis"]["kontak"][0]["siapa"].startswith("119")


def test_chat_rejects_bad_state_and_long_message(client):
    assert _chat(client, "halo", {"gejala": {"G99": 0.5}}).status_code == 422
    assert _chat(client, "halo", {"gejala": {"G01": 1.5}}).status_code == 422
    assert _chat(client, "halo", {"menunggu": "G99"}).status_code == 422
    assert _chat(client, "x" * 1001).status_code == 422


def test_chat_reset_returns_empty_state(client):
    r = client.post("/api/chat/reset")
    assert r.json() == {"gejala": {}, "menunggu": None, "sudah_ditanya": [], "jumlah_verifikasi": 0}


def test_user_text_never_reaches_logs_or_stdout(client, caplog, capsys):
    rahasia = "kalimatrahasia pusing susah tidur bunuh diri"
    with caplog.at_level(logging.DEBUG):
        _chat(client, rahasia)
        client.post("/api/assessment/diagnose", json={"jawaban": {"G71": 1.0}})
    out = capsys.readouterr()
    assert "kalimatrahasia" not in caplog.text + out.out + out.err


def test_source_has_no_print_calls():
    for path in SRC.rglob("*.py"):
        calls = [
            n
            for n in ast.walk(ast.parse(path.read_text(encoding="utf-8")))
            if isinstance(n, ast.Call) and getattr(n.func, "id", None) == "print"
        ]
        assert not calls, f"print() di {path.relative_to(SRC)}"


@pytest.mark.parametrize("path", ["/api/chat", "/api/chat/reset"])
def test_chat_routes_are_registered(client, path):
    assert path in client.get("/openapi.json").json()["paths"]


def test_chat_llm_normalizer_is_opt_in(client):
    calls: list[str] = []

    class SpyNormalizer:
        def normalize(self, text: str) -> str:
            calls.append(text)
            return "kepala pusing"

    original = client.app.state.normalizer
    client.app.state.normalizer = SpyNormalizer()
    try:
        r_default = client.post("/api/chat", json={"pesan": "kpala pusng"})
        assert r_default.status_code == 200
        assert calls == []

        r_opt_in = client.post("/api/chat", json={"pesan": "kpala pusng", "pakai_llm": True})
        assert r_opt_in.status_code == 200
        assert calls == ["kpala pusng"]
        assert r_opt_in.json()["state"]["gejala"]
    finally:
        client.app.state.normalizer = original


def test_chat_llm_rate_limit_falls_back_gracefully(client):
    from calmify.api.deps import RateLimiter

    assert (client.app.state.llm_limiter.limit, client.app.state.llm_limiter.window) == (20, 60.0)
    calls: list[str] = []

    class SpyNormalizer:
        def normalize(self, text: str) -> str:
            calls.append(text)
            return "kepala pusing"

    orig_norm = client.app.state.normalizer
    orig_lim = client.app.state.llm_limiter
    client.app.state.normalizer = SpyNormalizer()
    client.app.state.llm_limiter = RateLimiter(limit=2, window=60.0)
    try:
        for _ in range(3):
            r = client.post("/api/chat", json={"pesan": "kpala pusng", "pakai_llm": True})
            assert r.status_code == 200
        assert len(calls) == 2

        # krisis tetap terdeteksi walau kuota LLM sudah habis
        krisis = client.post(
            "/api/chat", json={"pesan": "aku pengen bunuh diri", "pakai_llm": True}
        ).json()
        assert krisis["krisis"]["diagnosa"] == "P12"
    finally:
        client.app.state.normalizer = orig_norm
        client.app.state.llm_limiter = orig_lim
