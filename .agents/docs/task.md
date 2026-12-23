# Calmify — Papan Tugas

Diperbarui: 2026-12-16. Aturan penyuntingan ada di skill `task-board`; ringkasnya: **ubah hanya baris Anda, di PR yang sama
dengan pekerjaannya.** Penanda: `[ ]` belum · `[~]` sebagian/sedang · `[x]` selesai · `[!]` terblokir keputusan (tabel D-x).
Rujukan temuan: S1–S5 dan N1–N8 di `reference/CALMIFY_PROJECT_CONTEXT.md` (Bagian 14); usulan I1–I9 di `reference/CALMIFY_REBUILD_IMPROVEMENTS.md`.

## Ringkasan kondisi

Fondasi selesai: skema + data KB (12 diagnosa, 70 gejala, 922 kata kunci), mesin CF dengan tes paritas, API baca +
asesmen manual dengan penanda krisis, kerangka frontend, folder `.agents`, CI. **Belum ada:** chatbot (NLP, dialog),
eskalasi krisis di jalur chat, admin, UI asesmen/chat. Tes `xfail` yang tersisa di `backend/tests/nlp` adalah daftar
target kerja.

## Selesai (fondasi)

| ID | Status | Tugas | Bukti |
|---|---|---|---|
| T-090 | [x] | Skema KB v2, loader, validator | `backend/src/calmify/kb/`, `tests/kb/` |
| T-091 | [x] | Ekspor data sistem lama ke JSON (6 kategori, 12 diagnosa, 70 gejala, 922 kata kunci); kontak dari `seed_data.py` (S1) | `scripts/legacy_export.py`, `data/` |
| T-092 | [x] | Port mesin CF, paritas dengan sistem lama | `tests/golden/` |
| T-093 | [x] | API baca + `/api/assessment/diagnose` (422 untuk input salah); router ditemukan otomatis | `tests/api/` |
| T-094 | [x] | Tes backend: unit, kb, golden, api, batas modul, xfail NLP (30) dan krisis | `backend/tests/` |
| T-095 | [x] | `.agents/` (PRD, arsitektur, task, 8 skill), `AGENTS.md`, `CLAUDE.md`, `scripts/sync_agent_skills.py` | `scripts/sync_agent_skills.py --validate` |
| T-096 | [x] | Kerangka frontend Vite + React + Tailwind v4, rute per fitur | `npm run build` |
| T-097 | [x] | CI, CONTRIBUTING, templat PR dan CODEOWNERS | `.github/` (belum dijalankan: T-060) |

## Keselamatan (`safety`, API)

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-001 | [x] | Implementasi `deteksi_krisis` (S2, S3) | | D-11 | Tes xfail di `tests/safety` lulus dan marker dihapus; tes false positive ditambah; berjalan pada teks asli tanpa jaringan |
| T-002 | [x] | Eskalasi di API: respons chat dan asesmen memuat kontak P12 + penanda `krisis` saat sinyal krisis atau P12 muncul, terlepas dari skor (S3, S4) | | T-001, T-020 | Tes API untuk kedua jalur; P12 tidak tertutup top-1. Jalur asesmen selesai; jalur chat menunggu T-020 |
| T-003 | [x] | Kebijakan privasi log: tidak ada teks pengguna di log/stdout (S5) | | | Tes yang menangkap log; tidak ada `print` teks pengguna |
| T-004 | [~] | Verifikasi nomor kontak darurat (data P12 sudah dipulihkan dari seed, ada tes regresi; hotline 119 dikonfirmasi pemilik 2026-12-23; keaktifan nomor/layanan lain di 12 diagnosa belum dicek) | | D-11 | Tiap nomor/layanan di 12 diagnosa dicek oleh manusia, tanggal cek dicatat di PR |
| T-005 | [x] | Tambah `saka-nlp==0.3.1` ke `pyproject.toml` dengan batas versi, perbarui `uv.lock`, catat versi yang dipakai 30 skenario (N8) | | | `uv sync --locked` memasang versi yang sama di semua mesin (`saka-nlp==0.3.1`) |

## NLP (`nlp`, `data/nlp`)

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-010 | [x] | Port `LexiconExtractor`: frasa utuh, token + akar kata, exact lalu fuzzy, negasi; pindahkan daftar negasi/batas konteks ke `data/nlp/rules.json` | | T-005 | Port apa adanya dengan `saka-nlp==0.3.1` lulus 24/30 skenario (identik dengan uji ulang referensi); 24 marker xfail dihapus, 6 sisanya ditandai `xfail(raises=AssertionError)` dengan alasan (N2/T-012, dll.) |
| T-011 | [x] | N1: "kurang" bukan negasi mentah ("kurang tidur" harus terdeteksi) | | T-010 | Skenario baru di `nlp_scenarios.json` lulus |
| T-012 | [x] | N2: tanda baca memutus konteks negasi walau menempel pada kata ("pusing.") | | T-010 | Skenario "tidak pusing. susah tidur" mendeteksi gejala tidur |
| T-013 | [x] | N3: fuzzy tidak memakai kata kunci pendek ("susah" ≈ "sua" → G49) | | T-010 | Skenario "sakit kepala dan susah tidur" tidak memunculkan G49 |
| T-014 | [x] | N4: tinjau dan bersihkan 202 kata kunci `tidak_terlacak` (kata umum seperti "serta", "orang", "tubuh") | | | Daftar yang dibuang/dipertahankan beserta alasan; 30 skenario tidak turun |
| T-015 | [x] | CF_user dinamis dari modifier intensitas/frekuensi, bobot dipisah jadi keyakinan_cocok × intensitas (I5) | | D-3, T-011 | Tabel modifier di `data/nlp/rules.json` (default 0,6); tes monoton: intensitas lebih tinggi → CF lebih tinggi |
| T-016 | [x] | Normalizer LLM cloud untuk koreksi typo (K1): antarmuka + `noop` + `llm`, opt-in, fallback, validasi keluaran, tanpa log teks | | D-4, D-5, T-001 | LLM di-mock di tes; timeout → fallback; krisis terdeteksi tanpa LLM; tidak ada key di `frontend/dist`. Batas pemakaian/teks persetujuan/retensi (D-5) masih perlu ditetapkan sebelum produksi |
| T-017 | [ ] | Ekstraktor embedding (I4), opsional | | T-010 | Himpunan uji metafora berlabel; fallback ke lexicon saat model tidak ada |

## Dialog dan chat (`dialog`, `api/routers/chat.py`)

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-020 | [x] | State machine chatbot + `/api/chat` + `/api/chat/reset` (port perilaku lama; perbaiki N6 memori setelah hasil final) | | T-010, T-001, D-8 | Tes dialog tanpa HTTP + tes API; tes 501 diganti |
| T-021 | [x] | Pertanyaan verifikasi aktif: pilih gejala dengan potensi kenaikan skor terbesar bagi 2–3 kandidat teratas (I7 jalur 2) | | T-020, T-030 | Pemilihan deterministik; tidak menanyakan gejala yang sudah ada; batas pertanyaan |

## Engine (`engine`)

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-030 | [x] | Hasil engine memuat `trace` (gejala penyumbang, CF tiap gejala) dan status kualitatif; angka tetap sama | | | Tes golden tetap hijau; trace dan status diekspos di API |
| T-031 | [!] | Skor dengan gejala mayor/minor + `min_mayor` (I2); satu gejala eksplisit P12 tidak lagi "rendah" | | D-1, T-040 | Tes golden diperbarui sadar; tes regresi diagnosa tanpa klasifikasi |
| T-032 | [!] | Bukti negatif dalam CF (I3), akumulasi CF+ dan CF− terpisah | | D-2 | Tes properti: tidak bergantung urutan, rentang −1..1 |
| T-033 | [x] | Pohon Kategori → Diagnosa → Gejala dengan DFS + gating (I1); P12 tidak dipangkas | | T-030 | Urutan kunjungan teruji; P12 selalu dievaluasi; peringkat tidak lebih buruk dari flat scan |

## KB dan data (`kb`, `data/`)

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-040 | [!] | Isi `tipe` mayor/minor dan `min_mayor` sesuai keputusan D-1 | | D-1 | Validator lulus; semua nilai tetap `belum_tervalidasi` |
| T-041 | [x] | Selaraskan skema dengan K2: `durasi_min` → informasi saja atau dihapus (D-6); `cf_pakar` negatif hanya bila D-2 mengizinkan | | D-6 | Skema, data, tes, dan `architecture.md` Bagian 5 konsisten |
| T-042 | [~] | Catat keterbatasan nilai CF bawaan (I8) di README dan UI; tanpa klaim validasi pakar | | | Teks ditinjau pemilik. README selesai; bagian UI menunggu T-050..T-053 |

## Frontend

> Catatan: UI sedang diperbarui / dikerjakan terpisah oleh anggota lain; fokus pekerjaan saat ini ada di backend.

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-050 | [~] | Beranda: paritas isi dengan `index.html` lama (kerangka sudah ada) | | | Teks dan disclaimer ditinjau |
| T-051 | [ ] | Asesmen manual: kategori → satu pertanyaan per layar → hasil (kerangka daftar kategori sudah ada) | | | Alur lengkap terhadap API; skala 5 pilihan; label tingkat |
| T-052 | [ ] | Halaman detail diagnosa | | | Menampilkan gejala, rekomendasi, kontak, urgensi |
| T-053 | [ ] | UI chat tanpa `innerHTML`, tombol reset, banner krisis, dialog persetujuan LLM | | T-020, T-016 | Tes render teks berisi HTML tampil sebagai teks |
| T-054 | [!] | Panel admin | | D-7 | Sesuai keputusan |
| T-055 | [ ] | Generate tipe TypeScript dari `/openapi.json` | | | `lib/api.ts` tidak lagi menulis tipe manual |
| T-056 | [ ] | Tes frontend (vitest) dan lint | | | CI menjalankannya |

## Ops

| ID | Status | Tugas | Owner | Bergantung | Selesai bila |
|---|---|---|---|---|---|
| T-060 | [ ] | Jalankan CI di push pertama dan perbaiki bila perlu (workflow belum pernah dijalankan) | | | Semua job hijau |
| T-061 | [ ] | Isi `CODEOWNERS` dengan handle nyata dan aktifkan branch protection | | | PR butuh CI hijau + 1 review |
| T-062 | [ ] | Rencana deployment: sajikan `frontend/dist`, variabel environment, penyimpanan rahasia | | D-5 | Dokumen + percobaan deploy |
| T-063 | [x] | Peringatan deprecation `starlette.testclient` + `httpx` pada pytest | | | Peringatan hilang atau didokumentasikan |

## Keputusan terbuka (D-x)

Default sementara dipakai agar pekerjaan tidak berhenti; **ubah di sini** bila pemilik memutuskan lain.

| ID | Pertanyaan | Memengaruhi | Default sementara |
|---|---|---|---|
| D-1 | Dasar klasifikasi mayor/minor tanpa sumber baru: label dari materi SDKI bawaan, keputusan tim, turunan `cf_pakar`, atau tunda? (I2) | T-031, T-040 | Tunda (tidak dikerjakan) |
| D-2 | Apakah jawaban "tidak" eksplisit dihitung sebagai bukti negatif? (I3) | T-032 | Tidak (I3 tidak dikerjakan) |
| D-3 | Konfirmasi skala intensitas tunggal 0,4 / 0,6 / 0,8 / 1,0 untuk manual dan chatbot (I5) | T-015 | Ya (diputuskan 2026-12-23; default 0,6 bila tanpa kata intensitas) |
| D-4 | Peran LLM: hanya koreksi typo, atau juga ekstraksi gejala? (K1) | T-016 | Hanya koreksi typo (PRD FR-06) |
| D-5 | Penyedia/model LLM, batas pemakaian, teks persetujuan, kebijakan retensi data | T-016, T-062 | Diputuskan 2026-12-23: penyedia Groq, model `qwen/qwen3.8-27b`, batas 20 req/menit per IP (fallback ke lexicon bila penuh), draf teks persetujuan opt-in: *"Aktifkan koreksi salah ketik (pesan saat ini dikirim ke Groq untuk diperbaiki ejaannya, tidak disimpan oleh Calmify)"*. Cek kebijakan retensi akun Groq sebelum produksi |
| D-6 | Durasi: informasi opsional atau ditiadakan? (I9) | T-041 | Ditiadakan |
| D-7 | Model admin: CRUD langsung (butuh penyimpanan + autentikasi) atau KB hanya berubah lewat PR di git? | T-054 | Lewat PR; admin ditunda |
| D-8 | State chat: stateless di klien atau cookie sesi bertanda tangan? | T-020 | Stateless di klien |
| D-9 | Framework frontend | semua FE | React + TypeScript |
| D-10 | Backend FastAPI (sudah diimplementasikan) atau kembali ke Flask? | semua BE | FastAPI |
| D-11 | Siapa peninjau klinis untuk frasa krisis dan kontak darurat? | T-001, T-004 | Sumber pakar yang sama (seorang dokter); kontak darurat: hotline layanan darurat 119 (dicatat 2026-12-23; nama/tanggal tinjauan tiap frasa dan nomor lain masih perlu dilengkapi) |
