# Calmify

Sistem pakar berbasis aturan (Certainty Factor) untuk **screening awal kesehatan mental** dalam bahasa Indonesia.
12 diagnosa keperawatan jiwa, 70 gejala, dua jalur: asesmen manual dan chatbot. Hasilnya **bukan diagnosis medis**.

Repo ini adalah rebuild dari aplikasi Flask lama: backend FastAPI + uv, frontend Vite + React + Tailwind, data KB berupa
berkas JSON per diagnosa, dan folder `.agents/` untuk AI agent.

> Status: fondasi, chatbot backend (`/api/chat`), deteksi krisis, dan perbaikan NLP selesai; UI asesmen/chat dan admin
> belum. Lihat `.agents/docs/task.md` dan `.agents/docs/implementation.md`.

## Keterbatasan (baca sebelum memakai hasilnya)

- Calmify adalah alat **screening awal**, bukan diagnosis medis dan bukan pengganti tenaga profesional.
- Nilai keyakinan pakar (`cf_pakar`) berasal dari sistem lama dan seluruhnya berstatus `belum_tervalidasi`: belum ada
  validasi pakar. Nilainya seragam tinggi (59 dari 70 gejala bernilai ≥ 0,90, termasuk gejala yang tidak spesifik),
  jadi skor tidak boleh dibaca sebagai probabilitas klinis.
- Skor memperlakukan semua gejala sama penting dan belum memakai bukti negatif atau klasifikasi mayor/minor.
- Daftar frasa krisis dan nomor kontak darurat belum ditinjau peninjau klinis dan belum dicek keaktifannya (D-11, T-004).

## Mulai cepat

Prasyarat: [uv](https://docs.astral.sh/uv/), Node.js ≥ 20.

```bash
# terminal 1: backend → http://127.0.0.1:8000  (dokumentasi API: /docs)
cd backend
uv sync
uv run uvicorn calmify.api.app:app --reload

# terminal 2: frontend → http://localhost:5173
cd frontend
npm install
npm run dev
```

Cek kualitas:

```bash
cd backend  && uv run pytest && uv run ruff check . && uv run ruff format --check .
cd frontend && npm run typecheck && npm run build
python scripts/sync_agent_skills.py --validate
```

## Struktur

```text
backend/     FastAPI + engine CF + (nlp, dialog, safety masih kerangka)
frontend/    Vite + React + TypeScript + Tailwind v4 (fitur per folder)
data/        KB (data/kb) dan kamus NLP (data/nlp), JSON di git
.agents/     PRD.md, architecture.md, task.md, reference/, skills/ (untuk AI agent dan tim)
scripts/     legacy_export.py, sync_agent_skills.py
```

## Bekerja bersama

- Mulai dari `.agents/docs/task.md`: ambil satu tugas, isi Owner, kerjakan di cabang `feat/T-xxx-nama`.
- Aturan kolaborasi dan alur PR: `CONTRIBUTING.md`.
- Memakai AI agent (Claude Code, opencode, Zed, Antigravity): `AGENTS.md` dan `.agents/README.md`.
- **Data klinis** (`data/`) tidak boleh diubah dari sumber lain: lihat skill `clinical-data-guard`.
