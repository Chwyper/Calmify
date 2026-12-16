# Calmify Backend

Python 3.12+, dikelola dengan [uv](https://docs.astral.sh/uv/).

```bash
uv sync                                   # pasang dependensi sesuai uv.lock
uv run pytest                             # jalankan tes
uv run ruff check . && uv run ruff format --check .
uv run uvicorn calmify.api.app:app --reload # API di http://127.0.0.1:8000 (docs: /docs)
```

Batas modul dan aturan dependensi: lihat `../.agents/docs/architecture.md`.
