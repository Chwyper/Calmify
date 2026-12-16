---
name: kb-edit
description: Cara menyunting Knowledge Base Calmify di data/kb/ (kategori, diagnosa, gejala, rekomendasi) dengan skema pydantic dan validator. Gunakan saat mengubah berkas P01.json sampai P12.json, categories.json, atau skema di backend/src/calmify/kb/models.py.
---

# Menyunting KB

Data KB adalah berkas JSON per diagnosa (satu orang satu berkas = jarang konflik merge).

```text
data/kb/categories.json            # 6 kategori
data/kb/diagnoses/P01.json … P12   # nama berkas HARUS sama dengan "kode" di dalamnya
```

Skema ada di `backend/src/calmify/kb/models.py`; validasi semantik di `backend/src/calmify/kb/loader.py` (`validate`).
Server gagal start bila KB tidak valid, jadi kesalahan terlihat segera.

## Langkah

1. **Baca dulu** skill `clinical-data-guard`. Nilai klinis tidak boleh dikarang.
2. Edit **satu** berkas diagnosa. Jaga urutan field dan indentasi 2 spasi (diff kecil, merge mudah).
3. Field baru pada skema: ubah `models.py`, beri nilai bawaan agar berkas lain tetap valid, tambahkan tes di
   `backend/tests/kb/test_kb.py`, dan perbarui bagian skema di `.agents/docs/architecture.md`.
4. Jalankan:

```bash
cd backend && uv run pytest tests/kb tests/golden tests/api && uv run ruff check . && uv run ruff format --check .
```

## Hal yang sering salah

- Satu kode gejala harus bernama sama di semua diagnosa (validator menolak selisih).
- `min_mayor` tidak boleh melebihi jumlah gejala bertipe `mayor`. Selama `tipe = belum_ditentukan` biarkan `null`.
- `kritis: true` hanya untuk diagnosa yang tidak boleh dipangkas logika apa pun (saat ini P12).
- Jangan menyunting kata kunci NLP di sini; itu di `data/nlp/keywords/` (skill `nlp-keywords`).
