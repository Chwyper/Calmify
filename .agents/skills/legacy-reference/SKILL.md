---
name: legacy-reference
description: Panduan memindahkan perilaku dari sistem CERNA lama (Flask, app.py, engine.py, nlp_engine.py) ke struktur baru, termasuk peta berkas lama ke modul baru dan lokasi dokumen referensi. Gunakan saat mengerjakan port seperti T-010 (LexiconExtractor) atau T-020 (dialog chatbot), atau saat perlu tahu perilaku sistem lama.
---

# Referensi sistem lama

Dokumen lengkap (kondisi sistem lama, temuan, dan backlog peningkatan) ada di `.agents/docs/reference/`:

- `CERNA_PROJECT_CONTEXT.md`: arsitektur lama, rumus, pipeline NLP (Bagian 9), alur chatbot (Bagian 10), temuan S1–S5 dan N1–N8 (Bagian 14).
- `CERNA_REBUILD_IMPROVEMENTS.md`: usulan peningkatan I1–I9, keputusan K1/K2, dan tinjauannya.

## Peta berkas

| Lama | Baru |
|---|---|
| `app.py` (route, dialog chatbot, admin) | `backend/src/cerna/api/routers/`, `dialog/` (T-020), admin menunggu D-7 |
| `engine.py` | `engine/` (selesai, ada tes paritas) |
| `models.py` + `cerna.db` + `seed_data.py` | `data/kb/*.json` + `kb/models.py` (selesai) |
| `nlp_engine.py` | `nlp/lexicon.py` (T-010) dan `safety/crisis.py` (T-001) |
| `nlp_seeder.py`, `inject_*`, `keyword_for_inject*.json` | `data/nlp/keywords/*.json` (kolom `asal`) |
| `update_db_contacts.py` | **tidak dipindah** (sumber bug S1) |
| `test_nlp.py` | `backend/tests/nlp/` + `tests/data/nlp_scenarios.json` |
| `templates/*.html` | `frontend/src/features/*` |

## Cara memindahkan perilaku

1. Tulis dulu tes karakterisasi (nilai dari sistem lama), baru porting. Contoh: `tests/golden/test_legacy_parity.py`.
2. Port apa adanya terlebih dulu, perbaikan bug (N1–N8) di tugas terpisah supaya perubahan bisa ditinjau.
3. Skrip `scripts/legacy_export.py` mengekspor data dari repo lama bila perlu diulang; kode lama tidak ada di repo ini.
4. Bila perilaku lama dan dokumen berbeda, kode lama yang benar; catat selisihnya di PR.
