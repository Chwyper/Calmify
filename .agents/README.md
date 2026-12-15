# Folder `.agents/`

Satu tempat untuk semua yang dibutuhkan AI agent *dan* anggota tim baru: dokumen proyek dan skill. Edit **di sini**,
jangan menyalinnya ke folder khusus tool.

```text
AGENTS.md                      # pintu masuk (root); CLAUDE.md hanya berisi "@AGENTS.md"
.agents/
  docs/PRD.md  architecture.md  task.md
  docs/reference/              # analisis sistem lama dan backlog peningkatan
  skills/<nama>/SKILL.md       # satu skill = satu folder; nama folder = field `name`
```

## Siapa membaca apa

Diverifikasi dari dokumentasi resmi pada 2026-12-12; tool ini cepat berubah, jadi cek ulang bila ada yang tidak terbaca.

| Tool | Instruksi | Skill proyek | Catatan |
|---|---|---|---|
| **opencode** | `AGENTS.md` (turun ke subfolder; jatuh ke `CLAUDE.md` bila tidak ada `AGENTS.md`) | `.agents/skills/`, juga `.opencode/skills/` dan `.claude/skills/` | `instructions` di `opencode.json` bisa memuat berkas tambahan. Nama skill harus unik di semua lokasi (lihat catatan duplikat di bawah) |
| **Zed agent** | Satu berkas pertama yang cocok dari daftar tetap; `AGENTS.md` termasuk, tanpa traversal subfolder | `.agents/skills/` (datar, tanpa subfolder); hanya worktree yang dipercaya | Instruksi ≠ skill: instruksi selalu aktif, skill dimuat sesuai kebutuhan |
| **Antigravity** | `AGENTS.md`/`GEMINI.md` dan `.agents/rules/*.md` di tiap level sampai root repo | `.agents/skills/<nama>/SKILL.md` | Hanya memindai satu tingkat; `GEMINI.md` mengalahkan `AGENTS.md` bila ada |
| **Claude Code** | `CLAUDE.md` (mengimpor `@AGENTS.md`) | **hanya** `.claude/skills/` | Karena itu ada `scripts/sync_agent_skills.py`. Bila Claude Code kelak membaca `.agents/skills/`, skrip ini bisa dihapus |

Sumber: opencode.ai/docs/rules dan /docs/skills · zed.dev/docs/ai/instructions dan /docs/ai/skills ·
antigravity.google/docs/rules dan /docs/customization-discovery · code.claude.com/docs/en/skills. Bahwa Claude Code tidak
memindai `.agents/skills/` berasal dari dokumentasi pihak ketiga dan diskusi di repo Claude Code (issue #31005); cek ulang.

## Claude Code: sinkronisasi skill

```bash
python scripts/sync_agent_skills.py          # buat .claude/skills/* (symlink; salinan bila symlink tidak bisa)
python scripts/sync_agent_skills.py --check  # exit 1 bila tidak sinkron
python scripts/sync_agent_skills.py --clean  # hapus hasil generate
```

`.claude/skills/` di-gitignore, jadi tidak ada duplikasi di git dan tidak ada konflik merge. Skill pribadi Anda di folder
itu tidak disentuh. **Catatan duplikat [belum diuji]:** opencode juga memindai `.claude/skills/`; bila ia melaporkan nama
skill ganda, jalankan `--clean` (atau pakai opencode tanpa menjalankan sinkronisasi).

## Menambah skill

1. Buat `.agents/skills/<nama-huruf-kecil>/SKILL.md` dengan frontmatter `name` (sama dengan nama folder) dan `description`
   (≤ 1024 byte; tulis kapan skill dipakai, karena itu yang dibaca agent untuk memilih).
2. Isi ≤ 500 baris; detail panjang ke `references/` di dalam folder skill. Folder skill **datar** (tanpa bersarang).
3. `python scripts/sync_agent_skills.py --validate` (dijalankan juga oleh CI).
4. Tambahkan ke tabel skill di `AGENTS.md`.

## Menambah atau mengubah dokumen

`task.md` aturannya ketat (skill `task-board`). `architecture.md` diperbarui di PR yang sama dengan perubahan struktur,
kontrak, atau rumus. `PRD.md` hanya diubah dengan persetujuan pemilik proyek.
