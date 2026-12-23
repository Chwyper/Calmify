"""Unit test untuk normalizer LLM (T-016, K1): noop, Groq mock, validasi keluaran, fallback, krisis."""

from __future__ import annotations

import logging

import pytest

from calmify import config
from calmify.dialog import ChatState, langkah
from calmify.nlp import GroqNormalizer, NoopNormalizer
from calmify.nlp.normalizer import SYSTEM_PROMPT, validasi_keluaran


class FakeExtractor:
    def __init__(self) -> None:
        self.seen: list[str] = []

    def extract(self, text: str) -> dict[str, float]:
        self.seen.append(text)
        return {}


def test_noop_returns_text_unchanged():
    assert NoopNormalizer().normalize("kpala pusng") == "kpala pusng"


def test_groq_normalizer_sends_fixed_prompt_and_returns_corrected_text():
    captured: dict = {}

    def fake_post(url, payload, headers, timeout):
        captured["url"] = url
        captured["payload"] = payload
        captured["headers"] = headers
        captured["timeout"] = timeout
        return {"choices": [{"message": {"content": "kepala pusing dan susah tidur"}}]}

    norm = GroqNormalizer("secret-key", "openai/gpt-oss-20b", timeout=3.0, post_fn=fake_post)
    assert norm.normalize("kpala pusng dan ssah tdr") == "kepala pusing dan susah tidur"
    assert captured["headers"]["Authorization"] == "Bearer secret-key"
    assert captured["headers"]["User-Agent"] == "calmify/0.1"
    assert captured["timeout"] == 3.0
    assert captured["payload"]["messages"][0] == {"role": "system", "content": SYSTEM_PROMPT}
    assert captured["payload"]["messages"][1] == {
        "role": "user",
        "content": "<teks>kpala pusng dan ssah tdr</teks>",
    }


def test_groq_normalizer_falls_back_on_timeout_without_logging(caplog, capsys):
    def boom(url, payload, headers, timeout):
        raise TimeoutError("kalimatrahasia timeout")

    norm = GroqNormalizer("secret-key", "openai/gpt-oss-20b", post_fn=boom)
    with caplog.at_level(logging.DEBUG):
        assert norm.normalize("kalimatrahasia pusng") == "kalimatrahasia pusng"
    out = capsys.readouterr()
    assert "kalimatrahasia" not in caplog.text + out.out + out.err


@pytest.mark.parametrize(
    "hasil",
    [
        None,
        "",
        "   ",
        "x",
        "a" * 200,
    ],
)
def test_validasi_keluaran_rejects_bad_output(hasil):
    asli = "kepala pusing banget"
    assert validasi_keluaran(asli, hasil) == asli


def test_dialog_detects_crisis_even_when_llm_fails(kb):
    def boom(url, payload, headers, timeout):
        raise TimeoutError("network down")

    ext = FakeExtractor()
    norm = GroqNormalizer("k", "m", post_fn=boom)
    b = langkah(ChatState(), "aku pengen bunuh diri", kb, ext, norm)
    assert b.krisis and b.hasil == ()


def test_dialog_detects_crisis_after_typo_correction(kb):
    def fix_typo(url, payload, headers, timeout):
        return {"choices": [{"message": {"content": "aku pengen bunuh diri"}}]}

    ext = FakeExtractor()
    norm = GroqNormalizer("k", "m", post_fn=fix_typo)
    b = langkah(ChatState(), "aku pengen bunh dri", kb, ext, norm)
    assert b.krisis and b.hasil == ()


def test_dialog_skips_normalizer_when_not_provided(kb):
    ext = FakeExtractor()
    langkah(ChatState(), "kpala pusng", kb, ext)
    assert ext.seen == ["kpala pusng"]


def test_llm_config_requires_provider_model_and_key(monkeypatch):
    monkeypatch.delenv("CALMIFY_LLM_PROVIDER", raising=False)
    monkeypatch.delenv("CALMIFY_LLM_MODEL", raising=False)
    monkeypatch.delenv("CALMIFY_LLM_API_KEY", raising=False)
    assert config.llm_config() is None

    monkeypatch.setenv("CALMIFY_LLM_PROVIDER", "groq")
    monkeypatch.setenv("CALMIFY_LLM_MODEL", "openai/gpt-oss-20b")
    monkeypatch.setenv("CALMIFY_LLM_API_KEY", "sk-test")
    monkeypatch.setenv("CALMIFY_LLM_TIMEOUT", "2.5")
    cfg = config.llm_config()
    assert cfg is not None
    assert (cfg.provider, cfg.model, cfg.api_key, cfg.timeout) == (
        "groq",
        "openai/gpt-oss-20b",
        "sk-test",
        2.5,
    )
