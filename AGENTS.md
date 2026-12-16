# Calmify — panduan untuk AI agent

Calmify adalah sistem pakar (Certainty Factor) untuk **screening awal kesehatan mental** dalam bahasa Indonesia. Hasilnya
bukan diagnosis medis. Repo ini adalah rebuild dari aplikasi Flask lama. Berkas ini dibaca otomatis oleh opencode, Zed,
Antigravity, dan (lewat `CLAUDE.md`) Claude Code.

## Baca dulu sebelum bekerja

1. `.agents/docs/task.md`: tugas, status, dan keputusan terbuka. **Mulai dari sini.**
2. `.agents/docs/architecture.md`: struktur, batas modul, kontrak.
3. `.agents/docs/PRD.md`: kebutuhan dan batas lingkup.
4. `.agents/docs/reference/`: analisis sistem lama (hanya bila porting perilaku lama).
5. `.agents/skills/<nama>/SKILL.md`: panduan per jenis pekerjaan (daftar di bawah). Muat skill yang relevan.

## Aturan yang tidak boleh dilanggar

- **Data klinis tidak boleh dikarang.** `data/kb/` dan `data/nlp/` berasal dari KB bawaan (keputusan K2): tidak ada diagnosa,
  gejala, nilai `cf_pakar`, ambang durasi, frasa krisis, atau nomor telepon dari sumber lain atau dari ingatan. Bila
  tugas butuh itu, **berhenti dan tanyakan pemilik proyek**. Baca skill `clinical-data-guard`.
- **Keselamatan lebih penting dari fitur.** Deteksi krisis independen dari CF/NLP/LLM; P12 tidak boleh dipangkas atau
  tertutup. Baca skill `safety-crisis-layer` sebelum menyentuh hasil, urutan, atau pesan krisis.
- **Privasi.** Jangan menyimpan atau mencetak teks pengguna. Jangan mengirim teks ke layanan luar tanpa persetujuan
  pengguna (K1).
- **Rahasia.** API key hanya dari environment di backend. Jangan menulisnya ke repo, log, atau frontend (`VITE_*` terkirim ke browser).
- **Jangan mengubah rumus skor diam-diam.** Perubahan harus memperbarui `backend/tests/golden/` dan `architecture.md` bersama-sama.
- **Jangan menyentuh banyak modul sekaligus** bila tidak perlu; ikuti batas modul (`tests/architecture`).
- Tes `xfail(strict)` di `tests/nlp` dan `tests/safety` adalah target kerja; hapus markernya saat implementasi membuatnya lulus.

## Perintah

```bash
# Backend (dari backend/)
uv sync                                   # pasang dependensi sesuai uv.lock
uv run pytest                             # semua tes
uv run ruff check . && uv run ruff format --check .
uv run uvicorn calmify.api.app:app --reload # http://127.0.0.1:8000  (docs: /docs)

# Frontend (dari frontend/)
npm install
npm run dev                               # http://localhost:5173, /api diteruskan ke :8000
npm run typecheck && npm run build

# Skill agent (dari root)
python scripts/sync_agent_skills.py --validate   # cek format semua skill
python scripts/sync_agent_skills.py              # untuk Claude Code: buat .claude/skills
```

## Peta repo

`backend/src/calmify/{kb,engine,nlp,safety,dialog,api,config.py}` · `frontend/src/features/<fitur>/` · `data/{kb,nlp}/` ·
`.agents/{docs,skills}/` · `scripts/`. Router baru = satu berkas di `api/routers/`; halaman baru = satu folder di
`frontend/src/features/`; keduanya terdaftar otomatis.

## Skill yang tersedia (`.agents/skills/`)

| Skill | Gunakan saat |
|---|---|
| `clinical-data-guard` | menyentuh `data/`, nilai CF, kontak, frasa krisis, atau diminta menambah diagnosa/gejala |
| `kb-edit` | menyunting KB atau skemanya |
| `nlp-keywords` | menambah/membersihkan kata kunci dan skenario uji NLP |
| `backend-feature` | menambah endpoint atau modul backend |
| `frontend-feature` | menambah halaman atau komponen frontend |
| `safety-crisis-layer` | T-001/T-002/T-003 atau apa pun yang memengaruhi eskalasi krisis |
| `task-board` | memperbarui `task.md` |
| `legacy-reference` | memindahkan perilaku dari sistem lama |

## Selesai berarti

Kriteria di kolom "Selesai bila" pada `task.md` terpenuhi, tes terkait hijau, `ruff` dan `tsc` bersih, baris tugas
diperbarui di PR yang sama, dan tidak ada nilai klinis yang berubah tanpa sumber.

## Catatan per tool

- **Zed** hanya memakai *satu* berkas instruksi proyek (yang pertama cocok dari `.rules`, `.cursorrules`, `.windsurfrules`,
  `.clinerules`, `.github/copilot-instructions.md`, `AGENT.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`) dan tidak menelusuri
  subfolder. Jangan menambah berkas yang lebih dulu dari `AGENTS.md`. Skill proyek Zed hanya dimuat dari worktree yang dipercaya.
- Rincian dan sumber: `.agents/README.md`.
