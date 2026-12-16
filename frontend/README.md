# Calmify Frontend

Vite + React + TypeScript + Tailwind CSS v4.

```bash
npm install
npm run dev        # http://localhost:5173 (meneruskan /api ke backend di :8000)
npm run typecheck
npm run build
```

- Satu fitur = satu folder di `src/features/<nama>/` dengan `routes.tsx` (rute terdaftar otomatis).
- Token desain ada di `src/styles/index.css` (`@theme`). Jangan menaruh rahasia/API key di sini:
  semua variabel `VITE_*` ikut terkirim ke browser.
- Panduan lengkap: skill `frontend-feature` di `../.agents/skills/`.
