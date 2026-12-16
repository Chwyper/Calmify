# Calmify — Product Requirements (rebuild)

> Dokumen ini menjawab **apa** yang dibangun dan **mengapa**. Cara membangunnya ada di `architecture.md`, daftar kerja
> di `task.md`. Kondisi sistem lama dan dasar analisisnya ada di `reference/`.
> Status: draf 1 (2026-12-12). Perubahan lingkup harus disetujui pemilik proyek dan dicatat di tabel D-x pada `task.md`.

## 1. Ringkasan

Calmify adalah aplikasi web **sistem pakar berbasis aturan** untuk *screening* awal kesehatan mental dalam bahasa Indonesia.
Pengguna menjawab kuesioner atau bercerita bebas ke chatbot; sistem menghitung tingkat keyakinan 12 diagnosa keperawatan
jiwa (70 gejala) dengan **Certainty Factor**, lalu menampilkan hasil, rekomendasi swadaya, dan kontak profesional.

Hasilnya adalah *screening*, **bukan diagnosis medis**. Konteks proyek: tugas mata kuliah *Sistem Pakar & Bahasa Alamiah*
(ITENAS Bandung). Rebuild ini mengganti aplikasi Flask lama dengan struktur yang bisa dikerjakan banyak orang.

## 2. Tujuan dan non-tujuan

**Tujuan**

1. Mempertahankan seluruh kemampuan sistem lama dengan hasil hitung yang sama (paritas terukur).
2. Menutup celah keselamatan sistem lama, terutama jalur risiko bunuh diri (P12).
3. Memperbaiki kualitas NLP chatbot (negasi, typo, false positive) dan menambah koreksi typo lewat LLM cloud.
4. Struktur repo yang memudahkan beberapa orang bekerja paralel dengan konflik merge minimal.
5. Frontend modern (Vite + Tailwind), tooling Python modern (uv), dan folder khusus AI agent berisi skill + dokumentasi.

**Non-tujuan (keputusan K2: sumber KB tetap bawaan)**

- Menambah diagnosa, gejala, atau kerangka acuan baru (DSM-5/ICD).
- Mengumpulkan data pakar baru (AHP/Delphi) atau menetapkan ambang durasi dari rujukan baru.
- Menyimpan riwayat asesmen atau akun pengguna.
- Menggantikan konsultasi profesional.

## 3. Pengguna

| Pengguna | Kebutuhan |
|---|---|
| Masyarakat umum (Indonesia) | Mengenali kemungkinan kondisi mental sejak dini dengan bahasa sehari-hari, tanpa login, dan tahu ke mana mencari bantuan |
| Orang dalam kondisi krisis | Mendapat bantuan darurat **segera**, tidak bergantung pada skor atau kelancaran fitur lain |
| Pakar / admin proyek | Meninjau dan memperbarui isi KB dan kamus NLP (bentuknya menunggu keputusan D-7) |
| Anggota tim dan AI agent | Memahami, mengubah, dan menguji sistem tanpa saling menimpa pekerjaan |

## 4. Keputusan pemilik yang mengikat

| Kode | Keputusan |
|---|---|
| K1 | LLM dipakai untuk menghindari kegagalan akibat **typo** pengguna, dijalankan lewat **cloud dengan API key**. Interpretasi sementara: LLM hanya menormalisasi teks (teks → teks), tidak menentukan gejala atau diagnosa (D-4). |
| K2 | Sumber gejala dan diagnosa **tetap bawaan** (12 diagnosa, 70 gejala, nilai `cf_pakar`, kategori, rekomendasi dari sistem lama). Tanpa sumber baru. |
| K3 | Frontend: Vite + Tailwind CSS. Python: uv. Folder AI agent berisi skill dan dokumen (`PRD.md`, `architecture.md`, `task.md`) yang dapat dibaca Claude, opencode, Zed agent, dan Antigravity. |
| K4 | Struktur repo harus memudahkan kerja banyak orang (merge mudah). |

## 5. Lingkup versi 1

### 5.1 Kebutuhan fungsional

| ID | Kebutuhan | Prioritas | Tugas | Dasar |
|---|---|---|---|---|
| FR-01 | **Asesmen manual**: pilih 1 dari 6 kategori, jawab satu pertanyaan per layar dengan skala 0,0 / 0,4 / 0,6 / 0,8 / 1,0, lihat hasil terurut. Label tingkat: ≥70 tinggi, 40–69 sedang, <40 rendah. | Must | T-051 | Perilaku lama (Konteks §11) |
| FR-02 | **Detail diagnosa**: deskripsi, daftar gejala, urgensi, rekomendasi swadaya, kontak profesional. | Must | T-052 | Perilaku lama |
| FR-03 | **Chatbot**: bercerita bebas (slang, typo), sistem mengekstrak gejala, maksimal 2 pertanyaan verifikasi ya/tidak, menampilkan 1 diagnosa teratas + tautan detail, tombol reset topik. | Must | T-010, T-020, T-053 | Perilaku lama (Konteks §10) |
| FR-04 | **Deteksi krisis & eskalasi**: frasa berisiko tinggi memicu bantuan darurat (P12) langsung, terlepas dari skor, urutan hasil, atau ketersediaan LLM. | Must | T-001, T-002 | Temuan S2–S4 |
| FR-05 | **Disclaimer** "bukan diagnosis medis" tampil di beranda, hasil, dan chat. | Must | T-050–T-053 | Perilaku lama |
| FR-06 | **Koreksi typo lewat LLM cloud**, opt-in, dengan fallback otomatis ke pipeline lama. | Should | T-016, T-053 | K1 |
| FR-07 | **CF_user dinamis** dari kata keterangan intensitas/frekuensi, memakai skala yang sama dengan asesmen manual. | Should | T-015 | I5 (D-3) |
| FR-08 | **Mayor/minor** + status kualitatif hasil; satu gejala eksplisit P12 tidak lagi berlabel "rendah". | Should | T-031, T-040 | I2 (D-1) |
| FR-09 | **Pohon hierarki + DFS nyata** dengan jejak penalaran; P12 tidak pernah dipangkas. | Should | T-030, T-033 | I1 |
| FR-10 | **Pertanyaan verifikasi aktif**: pilih gejala dengan potensi kenaikan skor terbesar bagi kandidat teratas. | Could | T-021 | I7 (jalur 2) |
| FR-11 | **Bukti negatif** dalam CF. Dikerjakan hanya bila D-2 memutuskan jawaban "tidak" dihitung. | Could | T-032 | I3 (D-2) |
| FR-12 | **Panel admin** untuk KB dan kamus NLP. Bentuknya menunggu D-7. | Could | T-054 | Perilaku lama |
| FR-13 | **Pencarian semantik (embedding)** untuk metafora; opsional di belakang antarmuka ekstraktor. | Could | T-017 | I4 |

Keterangan: rincian tiap peningkatan I1–I9 beserta tinjauannya ada di `reference/CALMIFY_REBUILD_IMPROVEMENTS.md`.

### 5.2 Kebutuhan non-fungsional

| ID | Kebutuhan |
|---|---|
| NFR-01 Keselamatan | P12 tidak boleh dipangkas, tertutup top-1, atau ditahan durasi. Eskalasi krisis independen dari CF/NLP/LLM. Kontak darurat P12 selalu benar (tes regresi S1). |
| NFR-02 Privasi | Server tidak menyimpan teks pengguna dan tidak menuliskannya ke log. Teks hanya dikirim ke LLM cloud setelah persetujuan eksplisit dan hanya pesan saat ini. |
| NFR-03 Rahasia | API key hanya di backend (environment). Tidak pernah ada di kode, repo, log, atau bundle frontend (`VITE_*` terbaca di browser). |
| NFR-04 Ketahanan | LLM dan embedding bersifat opsional; kegagalannya tidak boleh menghentikan chatbot (fallback ke `lexicon`, timeout pendek). |
| NFR-05 Reproducibility | Dependensi di-pin (`uv.lock`, `package-lock.json`); hasil NLP tidak boleh berubah karena versi library (temuan N8). |
| NFR-06 Kualitas | Setiap perubahan logika punya tes; CI hijau sebelum merge. Format kode otomatis (ruff). |
| NFR-07 Kolaborasi | Batas modul dijaga tes; satu router per berkas; data per diagnosa per berkas; rute frontend per fitur. |
| NFR-08 Bahasa | Seluruh UI, data, dan pesan sistem dalam bahasa Indonesia. |

## 6. Aturan data klinis

1. Sumber tunggal adalah KB bawaan (K2). Tidak ada nilai klinis yang boleh dikarang oleh developer maupun AI agent.
2. Semua nilai bawaan berstatus `belum_tervalidasi`; UI dan dokumen **tidak boleh** mengklaim nilai CF telah divalidasi pakar
   (nilai bawaan seragam tinggi: 59 dari 70 bernilai ≥ 0,90, termasuk gejala tidak spesifik).
3. Daftar frasa krisis dan kebijakan eskalasi memerlukan peninjau klinis yang ditunjuk pemilik (D-11).
4. Nomor kontak darurat harus diperiksa keaktifannya sebelum rilis (T-004).

## 7. Kriteria keberhasilan

| Kriteria | Ukuran | Status |
|---|---|---|
| Paritas hitung dengan sistem lama | 5 kasus golden identik (14,0 / 42,85 / 99,99 / 20,0 / 60,0); jumlah data 6/12/70/922 | Tercapai (tes hijau) |
| Data bawaan utuh | 12 diagnosa, 70 gejala, `cf_pakar` 0,86–1,00, tanpa nilai `tervalidasi` | Tercapai (tes hijau) |
| Kontak P12 benar | Tes regresi S1 hijau | Tercapai |
| Kualitas NLP | Tidak di bawah baseline sistem lama pada 30 skenario (repo: 26/30; dijalankan ulang dengan library terbaru: 24/30), dan N1–N3 punya skenario uji yang lulus | Belum (T-010–T-013) |
| Keselamatan | Seluruh kata kunci G71 bawaan (selain `tidak_terlacak`) memicu eskalasi ke P12 | Belum (T-001) |
| Privasi | Tes bahwa teks pengguna tidak muncul di log; tidak ada API key di `frontend/dist` | Belum (T-003, T-016) |
| Kolaborasi | Tes batas modul hijau; CI hijau di push pertama | Sebagian (CI belum pernah dijalankan: T-060) |

## 8. Risiko

| Risiko | Mitigasi |
|---|---|
| Hasil screening disalahartikan sebagai diagnosis | Disclaimer di semua layar hasil; bahasa hasil tidak menyatakan diagnosis |
| Celah krisis lolos (S2/S3) | Lapisan keselamatan terpisah + tes xfail strict sebagai target; peninjau klinis |
| Teks curhat bocor lewat LLM cloud/log | Opt-in, tidak ada penyimpanan/log, key hanya backend, fallback tanpa LLM |
| Nilai klinis dikarang agent/dev | Skill `clinical-data-guard`, status verifikasi, tes yang menolak `tervalidasi` |
| Dependensi NLP berubah dan hasil bergeser | Pin `saka-nlp` (T-005), skenario uji sebagai regresi |
| Konflik merge pada berkas bersama | Batas modul + penemuan otomatis router/rute + data per berkas; aturan di `CONTRIBUTING.md` |
| Klaim "DFS/forward chaining" tidak sesuai kode | I1 (T-033) mengimplementasikannya, atau klaim diubah (keputusan akademik) |

## 9. Keputusan terbuka

Daftar lengkap D-1 s.d. D-11 (dengan default sementara) ada di bagian bawah `task.md`.
