# data/

Data Calmify yang berada di git. Dibaca backend saat startup (`CALMIFY_DATA_DIR` dapat menggantinya) dan divalidasi oleh
`backend/src/calmify/kb/`. Server tidak mau start bila data tidak valid.

```text
kb/categories.json            6 kategori asesmen
kb/diagnoses/P01.json … P12   12 diagnosa dengan gejala, nilai cf_pakar, rekomendasi, kontak
nlp/keywords/P01.json … P12   922 kata kunci NLP, dikelompokkan per diagnosa dan gejala
```

## Asal data

Diekspor sekali jalan dari sistem lama dengan `scripts/legacy_export.py` (butuh salinan repo lama):

- KB (diagnosa, gejala, `cf_pakar`, rekomendasi) dan **kontak** dari `seed_data.py`. Kontak **tidak** diambil dari
  `cerna.db`: skrip `update_db_contacts.py` lama menimpa semua kontak dengan templat generik per urgensi, sehingga P12
  (risiko bunuh diri) justru mendapat kontak non-darurat (temuan S1).
- Kata kunci dari tabel `kata_kunci` di `cerna.db`. Field `asal` menandai sumbernya; `tidak_terlacak` = 202 entri yang
  tidak ditemukan di tiga sumber lain (hasil auto-seed, kandidat noise).

## Aturan

- Sumber klinis tetap bawaan (keputusan K2). Semua nilai berstatus `belum_tervalidasi`.
- Jangan mengarang nilai klinis. Baca `.agents/skills/clinical-data-guard/SKILL.md` sebelum menyunting.
- Jaga format: indentasi 2 spasi, urutan field tetap, satu diagnosa per berkas.
