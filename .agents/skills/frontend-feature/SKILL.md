---
name: frontend-feature
description: Cara menambah halaman atau fitur frontend Calmify (Vite, React, TypeScript, Tailwind v4) dengan rute otomatis per fitur, token desain, dan klien API. Gunakan sebelum membuat berkas di frontend/src/.
---

# Fitur frontend

Semua perintah dari folder `frontend/`: `npm install`, `npm run dev`, `npm run typecheck`, `npm run build`.

## Struktur

```text
src/features/<nama>/routes.tsx    # export default RouteObject[]  → terdaftar otomatis
src/features/<nama>/*.tsx         # halaman dan komponen milik fitur itu
src/components/                   # komponen bersama (Layout, dst.), ubah seperlunya
src/lib/api.ts, useFetch.ts       # klien API
src/styles/index.css              # token desain (@theme)
```

Menambah halaman = membuat folder fitur baru; **tidak ada** berkas rute bersama yang diedit.

## Aturan

- Panggil backend lewat path relatif `/api/...` (Vite meneruskannya ke :8000 saat dev).
- **Tidak ada rahasia di frontend.** Variabel `VITE_*` tertanam di bundle dan terbaca siapa pun. API key LLM hanya ada
  di backend.
- **Jangan** memakai `dangerouslySetInnerHTML` atau `innerHTML` untuk teks pengguna maupun balasan chat (celah XSS di
  sistem lama). Render sebagai teks React.
- Warna dan font dari token di `index.css` (`bg-paper`, `text-sage`, `font-serif`, `bg-cat-amber-bg`, …). Tulis nama kelas
  Tailwind utuh (jangan disusun dari string) agar terdeteksi.
- Disclaimer "bukan diagnosis medis" harus tetap terlihat di halaman hasil dan chat.
- Tipe API sementara ditulis di `lib/api.ts`; bila kontrak backend berubah, sesuaikan (otomatisasi: T-055).

## Sebelum selesai

```bash
npm run typecheck && npm run build
```
