---
name: nlp-keywords
description: Menambah, mengubah, atau membersihkan kata kunci NLP chatbot Calmify (data/nlp/keywords/P01.json sampai P12.json), serta menambah skenario uji di backend/tests/data/nlp_scenarios.json. Gunakan saat memperbaiki false positive atau false negative deteksi gejala.
---

# Kata kunci NLP

```text
data/nlp/keywords/P01.json … P12   # {"diagnosa": "P01", "gejala": {"G01": [{"kata","bobot","asal"}]}}
backend/tests/data/nlp_scenarios.json   # 30 skenario lama + skenario baru
```

Kamus ini bukan data klinis diagnosa, jadi boleh diperbaiki tim. Tetapi gejala yang bisa dipetakan tetap hanya 70
gejala bawaan (K2); jangan membuat gejala baru supaya sebuah kata "cocok".

## Aturan

- Field `asal`: `inject1`, `inject2`, `slang` = berasal dari sistem lama. **`tidak_terlacak` = 202 entri hasil
  auto-seed yang kandidat noise** (mis. "serta", "orang", "tubuh"); pembersihannya adalah tugas T-014. Entri baru
  ditulis `asal: "tim"`.
- `bobot` saat ini mencampur keyakinan kata dan intensitas. Nilai yang paling banyak dipakai 0,85; pakai itu bila ragu.
  Pemisahan bobot ada di T-015.
- Hindari kata umum yang cocok ke banyak gejala (lihat daftar ambigu di `.agents/docs/reference/`, Bagian 9).
- **Setiap perbaikan bug harus punya skenario uji.** Tambahkan `{id, nama, input, harus_ada, tidak_boleh_ada}` ke
  `nlp_scenarios.json` (id berikutnya, jangan menomori ulang), lalu pastikan tesnya gagal sebelum perbaikan.
- Perubahan di sini tidak boleh menurunkan hasil 30 skenario lama (baseline repo 26/30).

## Jalankan

```bash
cd backend && uv run pytest tests/kb tests/nlp
```

Sebelum `LexiconExtractor` diport (T-010), tes NLP berstatus xfail. Setelah itu, hasil tes adalah penentu.
