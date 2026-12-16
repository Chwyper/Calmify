---
name: safety-crisis-layer
description: Aturan dan alur kerja untuk lapisan keselamatan Calmify, yaitu deteksi krisis (backend/src/calmify/safety/), eskalasi ke kontak darurat P12, dan hal apa pun yang menyentuh risiko bunuh diri atau menyakiti diri. Gunakan untuk tugas T-001, T-002, T-003 atau saat mengubah urutan hasil, pemangkasan diagnosa, atau pesan hasil.
---

# Lapisan keselamatan

Sistem lama punya celah terverifikasi: kontak P12 salah, kalimat ide bunuh diri tidak mengarah ke P12, dan tidak ada
eskalasi tanpa melihat skor (temuan S1–S5 di `.agents/docs/reference/`). Aturan berikut mencegah terulang.

## Invarian (jangan dilanggar oleh fitur apa pun)

1. Deteksi krisis berjalan **sebelum dan terlepas dari** CF, embedding, dan LLM, pada **teks asli** pengguna.
   Tidak boleh menunggu panggilan jaringan.
2. P12 (`kritis: true`) **tidak pernah dipangkas** oleh DFS/pruning, tidak tertutup oleh pemilihan top-1, dan tidak
   ditahan oleh durasi.
3. Saat ada sinyal krisis, respons selalu memuat kontak P12 (119 ext 8, IGD, …) walaupun skornya rendah.
4. Teks pengguna **tidak** ditulis ke log, stdout, atau cache.
5. Fallback tanpa LLM harus tetap mendeteksi krisis.

## Yang tidak boleh dilakukan

- Mengarang daftar frasa krisis atau kebijakan eskalasi. Titik awal yang diizinkan hanya kata kunci G71 bawaan yang
  bukan `tidak_terlacak` (itulah yang dites di `tests/safety/test_crisis.py`). Perluasan butuh tinjauan klinis dan
  persetujuan pemilik; catat siapa peninjaunya di PR.
- Menurunkan cakupan deteksi demi mengurangi false positive tanpa persetujuan.

## Alur untuk T-001

1. Jalankan `uv run pytest tests/safety -q`; semua kasus xfail adalah target.
2. Implementasikan `deteksi_krisis` di `safety/crisis.py` (modul ini tidak boleh mengimpor modul calmify lain).
3. Hapus marker `xfail` pada tes yang lulus (strict: tes yang tiba-tiba lulus akan gagal sampai marker dihapus).
4. Tambahkan tes false positive (kalimat biasa yang tidak boleh memicu eskalasi), diajukan ke peninjau.
