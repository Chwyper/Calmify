"""Konfigurasi runtime. Satu-satunya tempat yang membaca environment variable."""

from __future__ import annotations

import os
from pathlib import Path

# backend/src/calmify/config.py -> root repo adalah parents[3]
REPO_ROOT = Path(__file__).resolve().parents[3]


def data_dir() -> Path:
    """Folder data (KB + kata kunci). Bisa diganti lewat CALMIFY_DATA_DIR (dipakai tes)."""
    env = os.environ.get("CALMIFY_DATA_DIR")
    return Path(env) if env else REPO_ROOT / "data"
