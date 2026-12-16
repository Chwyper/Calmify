---
name: clinical-data-guard
description: Baca SEBELUM mengubah atau menambah data klinis Calmify, yaitu apa pun di data/kb/ dan data/nlp/, nilai cf_pakar, tipe mayor/minor, ambang durasi, kontak darurat, teks rekomendasi, atau frasa krisis. Berisi aturan sumber bawaan (keputusan K2) dan jejak verifikasi. Gunakan juga saat diminta menambah diagnosa atau gejala baru.
---

# Penjaga data klinis

Calmify adalah alat screening kesehatan mental. Data klinis yang salah dapat merugikan pengguna, jadi data ini
diperlakukan berbeda dari kode.

## Aturan keras

1. **Sumber hanya KB bawaan (keputusan K2).** 12 diagnosa, 70 gejala, nilai `cf_pakar`, kategori, dan teks
   rekomendasi berasal dari sistem lama (`seed_data.py`). Jangan menambah diagnosa, gejala, kerangka acuan
   (DSM-5/ICD), ambang durasi, atau klasifikasi mayor/minor dari sumber lain.
2. **Jangan mengarang nilai klinis.** Tidak ada angka CF "perkiraan", tidak ada daftar frasa krisis buatan sendiri,
   tidak ada nomor telepon dari ingatan. Bila tugas membutuhkannya dan sumbernya tidak ada, **berhenti dan tanyakan
   pemilik proyek**, jangan isi dengan tebakan.
3. **Tidak ada nilai yang boleh berstatus `tervalidasi`.** Semua nilai bawaan `status_verifikasi = belum_tervalidasi`
   (tes `test_no_clinical_value_is_marked_validated` menjaganya). Mengubahnya butuh keputusan pemilik.
4. **Kontak darurat.** P12 harus selalu memuat 119 ext 8 dan IGD di urutan teratas (tes regresi S1). Jangan
   mengganti kontak dengan templat generik per urgensi (itu kesalahan sistem lama).
5. **Perbaikan salah ketik** pada teks boleh bila jelas, tetapi sebutkan di deskripsi PR agar mudah ditinjau.

## Sebelum selesai

```bash
cd backend && uv run pytest tests/kb tests/golden tests/api
```

Bila perubahan data sengaja mengubah hitungan (mis. jumlah gejala), perbarui tes `tests/kb/test_kb.py` di PR yang
sama dan jelaskan alasannya. Perubahan data yang memengaruhi skor harus memperbarui `tests/golden/` juga.

## Lihat juga

`kb-edit` (cara menyunting), `safety-crisis-layer` (frasa krisis), `.agents/docs/PRD.md` bagian Aturan data klinis.
