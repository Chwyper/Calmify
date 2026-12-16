# Berkontribusi

## Alur kerja

1. Pilih tugas di `.agents/docs/task.md` (jangan yang berstatus `[!]`). Isi kolom Owner dengan handle GitHub Anda.
2. Cabang pendek dari `main`: `feat/T-010-lexicon-port`, `fix/T-012-negasi-tanda-baca`, `docs/...`.
3. Commit kecil dan jelas; rebase ke `main` sebelum membuka PR dan lagi bila `main` bergerak.
4. PR kecil (idealnya < 400 baris berubah), satu modul, judul memuat ID tugas. Isi templat PR.
5. Merge setelah CI hijau dan satu review. Gunakan *squash merge*.
6. Perbarui baris tugas Anda di `task.md` **dalam PR yang sama**.

## Menghindari konflik merge

| Situasi | Lakukan |
|---|---|
| Menambah endpoint | Satu berkas baru di `backend/src/calmify/api/routers/` (ditemukan otomatis) |
| Menambah halaman | Satu folder baru di `frontend/src/features/` dengan `routes.tsx` (ditemukan otomatis) |
| Menyunting data | Satu berkas diagnosa per PR; jaga urutan field dan indentasi 2 spasi |
| `uv.lock` / `package-lock.json` konflik | Jangan merge manual: ambil versi `main`, lalu `uv lock` / `npm install` |
| Menyunting `task.md` | Hanya baris Anda; jangan memformat ulang tabel |
| Berkas bersama (`schemas.py`, `models.py`) | Perubahan kecil, PR sendiri, beri tahu tim |

Format otomatis (`ruff format`, `.editorconfig`, akhir baris LF) membuat diff hanya berisi perubahan nyata.
Di Windows, biarkan Git memakai `.gitattributes` repo ini (jangan memaksa CRLF).

## Standar

- Backend: `uv run ruff check . && uv run ruff format --check . && uv run pytest` hijau. Modul mengikuti batas di
  `architecture.md` Bagian 4 (dites).
- Frontend: `npm run typecheck && npm run build` hijau. Tanpa rahasia, tanpa `innerHTML` untuk teks pengguna.
- Perubahan logika harus disertai tes. Perbaikan bug NLP harus disertai skenario baru di `nlp_scenarios.json`.
- Perubahan rumus skor memperbarui `tests/golden/` dan `architecture.md` dalam PR yang sama.
- **Data klinis**: jangan mengubah nilai klinis tanpa sumber (lihat `.agents/skills/clinical-data-guard`).

## Memakai AI agent

Agent mengikuti aturan yang sama dengan manusia: cabang sendiri, PR kecil, tes, dan baris `task.md` sendiri. Anda
bertanggung jawab atas apa yang agent ajukan. Agent yang tidak punya sumber untuk nilai klinis harus berhenti dan bertanya,
bukan mengisi dengan tebakan. Pengaturan per tool: `.agents/README.md`.
