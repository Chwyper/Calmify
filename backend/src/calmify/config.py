"""Konfigurasi runtime. Satu-satunya tempat yang membaca environment variable."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

# backend/src/calmify/config.py -> root repo adalah parents[3]
REPO_ROOT = Path(__file__).resolve().parents[3]


def data_dir() -> Path:
    """Folder data (KB + kata kunci). Bisa diganti lewat CALMIFY_DATA_DIR (dipakai tes)."""
    env = os.environ.get("CALMIFY_DATA_DIR")
    return Path(env) if env else REPO_ROOT / "data"


@dataclass(frozen=True)
class LlmConfig:
    provider: str
    model: str
    api_key: str
    timeout: float = 5.0


def llm_config() -> LlmConfig | None:
    """Konfigurasi normalizer LLM (K1, T-016). None bila nonaktif atau belum lengkap."""
    provider = os.environ.get("CALMIFY_LLM_PROVIDER", "").strip().lower()
    model = os.environ.get("CALMIFY_LLM_MODEL", "").strip()
    api_key = os.environ.get("CALMIFY_LLM_API_KEY", "").strip()
    if provider != "groq" or not model or not api_key:
        return None
    raw_timeout = os.environ.get("CALMIFY_LLM_TIMEOUT", "").strip()
    try:
        timeout = float(raw_timeout) if raw_timeout else 5.0
    except ValueError:
        timeout = 5.0
    if timeout <= 0:
        timeout = 5.0
    return LlmConfig(provider=provider, model=model, api_key=api_key, timeout=timeout)
