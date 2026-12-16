---
name: backend-feature
description: Cara menambah fitur backend Calmify (FastAPI) dengan batas modul yang dijaga tes, yaitu endpoint baru, logika engine, NLP, dialog, atau safety. Gunakan sebelum membuat berkas baru di backend/src/calmify/ atau mengubah kontrak API.
---

# Fitur backend

Stack: Python 3.12+, FastAPI, Pydantic v2, dikelola **uv**. Semua perintah dari folder `backend/`.

## Batas modul (dijaga `tests/architecture/test_boundaries.py`)

| Modul | Boleh mengimpor |
|---|---|
| `kb`, `safety`, `config` | tidak ada modul calmify lain |
| `engine`, `nlp` | `kb` |
| `dialog` | `engine`, `nlp`, `safety`, `kb` |
| `api` | semuanya |

`fastapi`/`starlette` hanya boleh ada di `api`. Logika bisnis ditulis sebagai fungsi murni di modul domain, dan
router hanya menerjemahkan HTTP ke pemanggilan fungsi itu.

## Menambah endpoint

1. Buat **satu berkas** `src/calmify/api/routers/<nama>.py` yang mengekspos `router = APIRouter(prefix="/api/...")`.
   Router ditemukan otomatis; jangan mengedit `app.py`.
2. Model request/response ditaruh di `api/schemas.py` (kontrak OpenAPI → tipe TypeScript).
3. Validasi input lewat Pydantic; kembalikan 4xx yang jelas, jangan 500.
4. Tes di `tests/api/` memakai fixture `client`. Logika domain dites di foldernya sendiri.

## Menambah modul/paket baru

Tambahkan barisnya di `ALLOWED` pada `test_boundaries.py` **dan** di bagian Modul `architecture.md`.

## Sebelum selesai

```bash
uv run pytest && uv run ruff check . && uv run ruff format --check .
```

Perubahan rumus skor harus memperbarui `tests/golden/` dan `architecture.md` bersama-sama.
Rahasia (API key) hanya dibaca dari environment di `config.py`, tidak pernah ditulis ke repo atau log.
