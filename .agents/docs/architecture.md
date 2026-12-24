# Calmify — Arsitektur (rebuild)

> Dokumen ini menjelaskan **bagaimana** sistem dibangun dan aturan yang menjaga kerja paralel. Kebutuhan ada di
> `PRD.md`, daftar kerja di `task.md`. Bagian bertanda **[ada]** sudah diimplementasikan dan dites; **[rencana]**
> belum ada; **[usulan]** menunggu keputusan di tabel D-x pada `task.md`.

## 1. Gambaran

```mermaid
flowchart LR
  U[Browser] -->|/api/*| API[api: FastAPI routers]
  API --> ENG[engine: CF + inferensi]
  API --> DLG[dialog: state chatbot]
  DLG --> SAFE[safety: deteksi krisis]
  DLG --> NLP[nlp: normalizer + extractor]
  DLG --> ENG
  NLP -. opsional, opt-in .-> LLM[(LLM cloud)]
  ENG --> KB[kb: skema + loader]
  NLP --> KB
  KB --> DATA[(data/ : JSON di git)]
```

- **Monorepo**: `backend/` (Python, uv), `frontend/` (Vite), `data/` (KB dan kamus NLP), `.agents/` (dokumen + skill AI agent).
- **KB dibaca ke memori saat startup** dari `data/` (gagal cepat bila tidak valid). Tidak ada database untuk KB di v1 **[ada]**.
- **Tanpa penyimpanan data pengguna**: server tidak menyimpan hasil, teks, maupun akun.

## 2. Stack

| Lapisan | Pilihan | Status |
|---|---|---|
| Backend | Python ≥ 3.12, FastAPI, Pydantic v2, uvicorn; dikelola **uv** | [ada] (D-10) |
| Frontend | Vite, React, TypeScript, Tailwind CSS v4, react-router | [ada] (D-9: React = default sementara) |
| Data | JSON per diagnosa / per kata kunci di `data/`, divalidasi pydantic | [ada] |
| NLP | `saka-nlp` (normalisasi/akar kata) + kamus kata kunci + fuzzy | [rencana] T-005, T-010 |
| LLM | API cloud, hanya sebagai `normalizer` (koreksi typo) | [rencana] K1, T-016 |
| Lint/format | ruff (backend); `tsc --noEmit` (frontend) | [ada] |
| CI | GitHub Actions (`.github/workflows/ci.yml`) | [ada, belum pernah dijalankan] T-060 |

## 3. Struktur repositori

```text
AGENTS.md, CLAUDE.md             # pintu masuk AI agent (CLAUDE.md hanya "@AGENTS.md")
.agents/
  docs/ PRD.md architecture.md task.md   # dokumen proyek (sumber kebenaran)
  docs/reference/                        # analisis sistem lama + backlog peningkatan
  skills/<nama>/SKILL.md                 # skill agent (sumber tunggal)
backend/
  pyproject.toml, uv.lock
  src/calmify/
    config.py                    # satu-satunya pembaca environment variable
    kb/                          # models.py (skema), loader.py (muat + validasi)
    engine/                      # cf.py, inference.py (fungsi murni)
    nlp/                         # base.py (antarmuka), lexicon.py (T-010)
    safety/                      # crisis.py (T-001)
    dialog/                      # state machine chatbot (T-020)
    api/                         # app.py, deps.py, schemas.py, routers/*.py
  tests/                         # unit, kb, golden, api, nlp, safety, architecture, data
frontend/
  src/app/                       # App.tsx, routes.tsx (rute dikumpulkan otomatis)
  src/features/<fitur>/          # routes.tsx + halaman milik fitur
  src/components/, src/lib/, src/styles/index.css
data/
  kb/categories.json, kb/diagnoses/P01.json … P12.json
  nlp/keywords/P01.json … P12.json
scripts/
  legacy_export.py               # sekali jalan: ekspor data sistem lama
  sync_agent_skills.py           # validasi skill + buat .claude/skills untuk Claude Code
```

## 4. Modul dan aturan dependensi **[ada]**

Aturan ini dites oleh `backend/tests/architecture/test_boundaries.py`. Menambah paket baru wajib menambah barisnya di
tes **dan** di tabel ini.

| Modul | Tanggung jawab | Boleh mengimpor modul calmify |
|---|---|---|
| `kb` | Skema + pemuat + validator KB | — |
| `safety` | Deteksi sinyal krisis, tanpa dependensi | — |
| `config` | Baca environment | — |
| `engine` | CF dan inferensi (fungsi murni di atas objek KB) | `kb` |
| `nlp` | Normalizer dan ekstraktor gejala | `kb` |
| `dialog` | State machine chatbot (tanpa HTTP) | `engine`, `nlp`, `safety`, `kb` |
| `api` | HTTP: routers, kontrak, wiring | semuanya |

Aturan tambahan: `fastapi`/`starlette`/`uvicorn` hanya di `api`; logika bisnis tidak tahu HTTP; I/O file hanya di `kb.loader`.

## 5. Data dan skema KB v2 **[ada]**

Skema di `backend/src/calmify/kb/models.py`. Nama berkas diagnosa **harus** sama dengan `kode`.

| Entitas | Field | Catatan |
|---|---|---|
| Kategori | `id`, `label`, `icon` (path SVG), `deskripsi`, `warna` | 6 kategori; `warna` memetakan ke token `cat-*` frontend |
| Diagnosa | `kode` (`P\d{2}`), `nama`, `kategori`, `kerangka_acuan`, `deskripsi`, `urgensi` (`low/medium/high/critical`), `kritis`, `min_mayor`, `rekomendasi`, `gejala[]`, `sumber`, `status_verifikasi` | `kritis=true` = tidak boleh dipangkas (P12) |
| Rekomendasi | `ringkas`, `detail[]`, `hubungi[{siapa, alasan}]` | Teks bawaan sistem lama |
| Gejala (relasi) | `kode` (`G\d{2}`), `nama`, `cf_pakar` (−1..1), `tipe` (`mayor/minor/belum_ditentukan`), `sumber`, `status_verifikasi` | Bawaan: `tipe=belum_ditentukan`, `status=belum_tervalidasi` |
| Kata kunci | `diagnosa`, `gejala{G: [{kata, bobot (0,1], asal}]}` | `asal`: `inject1`, `inject2`, `slang`, `tidak_terlacak` (99 entri sisa setelah T-014 tahap 2), `tim` (entri baru) |

Validator (`kb.loader.validate`) menolak: kategori tidak dikenal, kode gejala ganda, nama gejala berbeda antar diagnosa,
`min_mayor` > jumlah gejala mayor, nama berkas ≠ kode, kata kunci untuk gejala yang bukan milik diagnosanya,
`cf_pakar` ≤ 0 (bukti negatif belum diimplementasikan), diagnosa tanpa berkas kata kunci, dan nama berkas kata kunci
≠ `diagnosa`. Berkas yang tidak lolos skema pydantic dilaporkan sebagai `KBError` beserta nama berkasnya.

Catatan keputusan K2: `cf_pakar` negatif ada di skema tetapi **belum dipakai**; validator sementara menolak nilai ≤ 0
sampai T-032 (D-2) mengizinkan bukti negatif. `durasi_min` dihapus dari skema dan data (D-6 = ditiadakan, T-041).
Sumber nilai: `seed_data.py` sistem lama; kontak diambil dari seed, bukan dari `cerna.db` (di DB lama kontak P12 salah, S1).

## 6. Mesin inferensi **[ada: perilaku lama]**

```text
untuk tiap diagnosa P, gejala g dengan CF_user(g) > 0:
    cf_i  = CF_pakar(P, g) × CF_user(g)
CF_gabung = cf_1;  lalu untuk i ≥ 2:  CF_gabung = CF_gabung + cf_i × (1 − CF_gabung)
rasio     = gejala_cocok / total_gejala_P
keyakinan = round(CF_gabung × rasio × 100, 2)       # persen; diurutkan menurun
diagnosa tanpa gejala cocok tidak dikembalikan
```

- Kode: `engine/cf.py` (`combine_positive`), `engine/inference.py` (`jalankan_diagnosa(kb, user_inputs, kode_diagnosa=None)`).
- Dikunci oleh `tests/golden/test_legacy_parity.py` (14,0 / 42,85 / 99,99 / 20,0 / 60,0).
- **Keterbatasan yang diketahui** (jangan "diperbaiki" diam-diam): pengali `rasio` menganggap semua gejala sama penting
  (P12 satu gejala eksplisit = 20%); tidak ada bukti negatif; urgensi tidak memengaruhi skor; tidak ada gejala bersama
  antar diagnosa; tidak ada DFS/forward chaining eksplisit meski klaim lama menyebutnya.
- **Pohon + DFS [ada, T-033]**: `engine/tree.py` `jalankan_pohon` menelusuri Kategori → Diagnosa dan memangkas kategori tanpa gejala terjawab, kecuali yang memuat diagnosa `kritis` (P12). Peringkat identik dengan pindai datar (dites); hasil tambahannya jejak kunjungan. Gating mayor/minor menunggu D-1.
- **Rencana**: mayor/minor (T-031, D-1) → bukti negatif (T-032, D-2).
  Setiap perubahan rumus memperbarui tes golden **dan** bagian ini dalam PR yang sama.

## 7. Pipeline teks chatbot **[rencana]**

```text
teks asli
  ├─► safety.deteksi_krisis(teks asli)            # selalu, tanpa jaringan, tanpa LLM
  └─► Normalizer (noop | llm)  ──► teks ternormalisasi
            └─► safety.deteksi_krisis(teks ternormalisasi)
            └─► SymptomExtractor (lexicon [+ embedding]) ──► {kode_gejala: cf_user}
```

- `SymptomExtractor` (Protocol, `nlp/base.py`) **[ada]**: `extract(text) -> {kode_gejala: cf_user ∈ (0,1]}`.
  `LexiconExtractor` belum diport (T-010): phrase match berbatas kata, token + akar kata, exact lalu fuzzy (≥ 0,75),
  negasi berbasis konteks. Daftar negasi/batas konteks ada di `reference/CALMIFY_PROJECT_CONTEXT.md` Bagian 9.
- `Normalizer` (Protocol, `nlp/base.py`) **[ada, T-016]**: `normalize(text) -> str`. Implementasi `NoopNormalizer` (default dan fallback) dan `GroqNormalizer` (`nlp/normalizer.py`, opt-in lewat `pakai_llm: true` pada `POST /api/chat`).
- **LLM (K1)** hanya untuk koreksi typo, **tidak** menentukan gejala/diagnosa (D-4). Syarat wajib: key di environment backend;
  opt-in pengguna; hanya pesan saat ini yang dikirim; tidak di-log; prompt tetap, teks pengguna diperlakukan sebagai data
  (anti prompt injection); keluaran divalidasi (hanya teks, rasio panjang wajar, menyimpang jauh → pakai teks asli);
  timeout pendek dan fallback ke `noop`; batas pemakaian per sesi.
- Perbaikan yang sudah dijadwalkan: N1 `kurang` bukan negasi mentah (T-011), N2 tanda baca sebagai batas konteks (T-012),
  N3 fuzzy memakai panjang kata kunci minimum (T-013), N4 bersihkan `tidak_terlacak` (T-014), CF_user dari modifier (T-015).

## 8. Dialog chatbot **[rencana, T-020]**

Perilaku acuan = sistem lama (`reference/CALMIFY_PROJECT_CONTEXT.md` Bagian 10): sapaan/basa-basi, sinyal "selesai",
memori gejala (CF maksimum), diagnosa top-1, verifikasi bila `keyakinan < 85` atau `gejala_cocok < 3` dengan maksimal
2 pertanyaan, jawaban "ya" = CF 0,8. Perbaikan: memori dibersihkan setelah hasil final (N6).

- Modul `dialog` berisi fungsi murni `langkah(state, pesan) -> (state, balasan)`, dites tanpa HTTP.
- **[usulan, D-8] Stateless**: state `{gejala, menunggu, sudah_ditanya, jumlah_verifikasi}` dibawa klien pada tiap
  request dan divalidasi server (kode gejala valid, nilai 0–1). Tidak ada sesi di server, aman multi-worker, tidak ada
  secret sesi. Alternatif: cookie sesi bertanda tangan.
- **Kontrak [usulan]**: `POST /api/chat` `{pesan, state?}` → `{balasan, state, hasil?, krisis?}`;
  `POST /api/chat/reset`. Saat ada sinyal krisis, `krisis` memuat kontak P12 dan frontend menampilkannya mencolok.

## 9. API

Kontrak ada di `api/schemas.py`; dokumentasi interaktif di `/docs`, skema di `/openapi.json`.

| Method | Path | Fungsi | Status |
|---|---|---|---|
| GET | `/api/health` | `{status, diagnosa, gejala, kata_kunci}` | [ada] |
| GET | `/api/categories` | Kategori + `jumlah_pertanyaan` + daftar diagnosa | [ada] |
| GET | `/api/categories/{id}/questions` | Gejala unik kategori, urut kode | [ada] |
| GET | `/api/diagnoses/{kode}` | Detail diagnosa + rekomendasi + kontak | [ada] |
| POST | `/api/assessment/diagnose` | `{jawaban:{G..: 0–1}, kategori?}` → hasil terurut + `krisis` (kontak P12) bila P12 muncul, tanpa bergantung skor; 422 untuk input tidak valid | [ada] |
| POST | `/api/chat` | `{pesan, state?}` → `{balasan, state, hasil[], krisis?}`; state dibawa klien, divalidasi (422) | [ada] T-020 |
| POST | `/api/chat/reset` | Mengembalikan state kosong | [ada] T-020 |
| — | `/api/admin/*` | Bentuk menunggu D-7 | [usulan] |

Error: 404 untuk kategori/diagnosa tidak ada, 422 untuk input tidak valid, tidak pernah 500 karena input pengguna.

## 10. Frontend **[ada: kerangka]**

- `src/features/<fitur>/routes.tsx` meng-export `RouteObject[]`; `app/routes.tsx` mengumpulkannya dengan `import.meta.glob`.
  Menambah halaman tidak mengedit berkas bersama.
- Dev: `npm run dev` di :5173, `/api` diteruskan ke `127.0.0.1:8000` (proxy Vite), jadi tidak perlu CORS.
  Produksi: backend atau web server menyajikan `frontend/dist` (T-062).
- Token desain di `src/styles/index.css` (`@theme`): palet *sage*, Lora (judul) dan Inter (isi), warna kategori `cat-*`.
- Render teks pengguna/balasan chat sebagai teks React, **bukan** HTML (XSS di sistem lama). Tidak ada rahasia di frontend.
- Tipe API ditulis manual di `lib/api.ts` sampai T-055 menggenerasinya dari OpenAPI.

## 11. Pengujian

| Folder `backend/tests/` | Fungsi |
|---|---|
| `unit/` | Primitif CF |
| `kb/` | Jumlah data, invarian KB bawaan, validator (merusak salinan data di tmp) |
| `golden/` | Paritas dengan sistem lama |
| `api/` | Kontrak HTTP (TestClient), validasi 422, penemuan router |
| `architecture/` | Batas modul |
| `nlp/`, `safety/` | **xfail strict** = target pekerjaan (T-010, T-001). Saat implementasi membuat tes lulus, strict memaksa marker dihapus |

Tes memakai data asli di `data/` (bukan fixture palsu), sehingga perubahan data yang merusak langsung terlihat.

## 12. Kerja paralel: aturan yang menjaga merge tetap mudah

1. **Kepemilikan per modul** (`CODEOWNERS`, T-061); satu PR menyentuh satu modul bila bisa.
2. **Tambah fitur = tambah berkas**: router baru di `api/routers/`, fitur baru di `frontend/src/features/`, tidak ada daftar bersama.
3. **Data per berkas**: satu diagnosa satu JSON, kata kunci per diagnosa; JSON berindentasi 2 spasi dengan urutan field tetap.
4. **Berkas bersama minimal**: `task.md` (aturan di skill `task-board`), `schemas.py`, `models.py`.
5. **Lockfile** (`uv.lock`, `package-lock.json`): jangan merge manual; selesaikan konflik dengan `uv lock` / `npm install`.
6. Format otomatis (`ruff format`, `.editorconfig`, `eol=lf`) supaya diff hanya berisi perubahan nyata.
7. Cabang pendek `feat/T-xxx-nama`, PR kecil, rebase ke `main` sebelum membuka PR. Detail di `CONTRIBUTING.md`.

## 13. Konfigurasi dan rahasia

| Variabel | Fungsi | Status |
|---|---|---|
| `CALMIFY_DATA_DIR` | Lokasi folder `data/` (dipakai tes) | [ada] |
| `CALMIFY_LLM_PROVIDER`, `CALMIFY_LLM_MODEL`, `CALMIFY_LLM_API_KEY`, `CALMIFY_LLM_TIMEOUT` | Normalizer LLM Groq (K1, opsional) | [ada] T-016, D-5 |
| `CALMIFY_SESSION_SECRET` | Hanya bila D-8 memilih cookie sesi | [usulan] |

Semua dibaca hanya di `config.py`. File `.env` di-gitignore; sediakan `.env.example` tanpa nilai rahasia saat T-016.

## 14. Catatan keputusan arsitektur (ADR ringkas)

| ADR | Keputusan | Status |
|---|---|---|
| 1 | Monorepo `backend/ frontend/ data/ .agents/` | Diputuskan |
| 2 | FastAPI + Pydantic v2 + uv; kontrak lewat OpenAPI | Diimplementasikan; konfirmasi D-10 |
| 3 | KB = JSON di git, dimuat ke memori; tanpa DB untuk KB v1 | Diimplementasikan; berdampak pada admin (D-7) |
| 4 | Pipeline teks berlapis: normalizer (opsional) → extractor; LLM hanya normalizer | Usulan (K1, D-4) |
| 5 | State chat stateless di klien | Usulan (D-8) |
| 6 | `.agents/` = sumber tunggal dokumen + skill; `AGENTS.md` = pintu masuk; `.claude/skills/` hasil generate | Diputuskan |
| 7 | Frontend: Vite + React + TS + Tailwind v4, fitur per folder, rute otomatis | Diimplementasikan; konfirmasi D-9 |
