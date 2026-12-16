# Calmify — Backlog Peningkatan Rebuild (usulan pemilik + hasil tinjauan)

> **Fungsi dokumen ini:** mencatat sembilan usulan peningkatan sistem untuk rebuild, lalu membandingkannya dengan **kode dan data asli** yang sudah dianalisis di `CALMIFY_PROJECT_CONTEXT.md`. Setiap item memuat: apa yang benar, apa yang perlu dikoreksi, prasyarat, rancangan yang disarankan, dan kriteria selesai yang bisa diuji.
> **Bukan** PRD. Dokumen ini menjadi bahan baku untuk `PRD.md`, `architecture.md`, dan `task.md`.
> Dokumen pendamping: `CALMIFY_PROJECT_CONTEXT.md` (kondisi sistem lama). Istilah dan kode temuan (S1–S5, N1–N8) mengacu ke dokumen itu.

**Label yang dipakai:**

- **[USULAN PEMILIK]** isi usulan sebagaimana disampaikan pemilik proyek.
- **[TERUJI]** diverifikasi dengan menjalankan kode/data lama di sandbox (Python 3.12, `saka-nlp` 0.3.1).
- **[KODE]** dibaca langsung dari source code.
- **[ANALISIS]** penilaian dari pembacaan kode, bukan fakta yang tertulis di repo.
- **[PERLU DIVERIFIKASI]** pernyataan dari pengetahuan umum yang belum dicek ke sumber resmi. Jangan dijadikan fakta klinis sebelum dicek.

**Status tinjauan:** `VALID` (sesuai temuan), `VALID + CATATAN` (arah benar, ada koreksi atau syarat), `PERLU KEPUTUSAN` (tidak bisa dikerjakan sebelum tim memutuskan hal tertentu), `DIPUTUSKAN` (sudah ditetapkan pemilik, lihat Bagian 0), `DI LUAR LINGKUP` dan `DIBATASI` (dipersempit oleh keputusan K2).

---

## 0. Keputusan Pemilik (berlaku untuk seluruh dokumen ini)

Dua keputusan berikut ditetapkan pemilik proyek setelah draf pertama dokumen ini. Bila bertentangan dengan usulan atau saran lain di bawah, **keputusan ini yang menang**.

**K1. LLM dipakai untuk mengatasi typo pengguna, dijalankan lewat cloud (API key).**

- **[USULAN PEMILIK]** Tujuan LLM: menghindari kegagalan akibat salah ketik pada teks pengguna. Dijalankan lewat API cloud dengan API key.
- **[INTERPRETASI]** Peran LLM dibatasi pada **normalisasi teks (teks → teks)**: memperbaiki typo, singkatan, dan ejaan, lalu hasilnya diteruskan ke ekstraktor `lexicon` yang deterministik. LLM **tidak** menentukan gejala, CF, maupun diagnosa. Bila LLM juga diminta mengekstrak gejala, itu perluasan yang perlu dikonfirmasi (lihat I6 dan Bagian 6).
- **Syarat yang wajib dipenuhi:**
  - API key hanya ada di **backend** (environment variable). Jangan pernah ditaruh di kode Vite: variabel berawalan `VITE_` ikut tertanam di bundle yang dikirim ke browser dan bisa dibaca siapa saja. Frontend memanggil endpoint backend kita, bukan API LLM langsung.
  - Persetujuan eksplisit (opt-in) sebelum teks pengguna dikirim ke pihak ketiga; teks pengguna tidak disimpan dan tidak dicetak ke log (dokumen konteks, S5).
  - Deteksi krisis berjalan pada teks **asli** dan tidak menunggu LLM.
  - Fallback otomatis ke pipeline lama bila API gagal, timeout, atau kuota habis.

**K2. Sumber gejala dan diagnosa tetap bawaan; tidak ada sumber baru.**

- **[USULAN PEMILIK]** Pakai KB bawaan: 12 diagnosa dan 70 gejala beserta nilai `cf_pakar`, kategori, dan teks rekomendasi apa adanya.
- **[INTERPRETASI]** Artinya: tidak menambah kerangka acuan (mis. DSM-5/ICD), diagnosa baru, atau gejala baru, dan tidak mengumpulkan data pakar baru (AHP/Delphi, klasifikasi mayor/minor dari pakar, ambang durasi dari rujukan baru). Memeriksa apakah nomor kontak masih aktif **bukan** sumber baru, itu verifikasi dan tetap perlu (dokumen konteks, S1). Bila maksud Anda lebih longgar atau lebih ketat dari ini, koreksi bagian ini.
- **Dampak ke tiap item:** tabel di Bagian 1 dan blok "Dampak keputusan pemilik" di tiap item.

---

## 1. Ringkasan

| ID | Usulan | Status | Dampak keputusan pemilik (K1/K2) | Modul |
|---|---|---|---|---|
| I1 | Pohon hierarki diagnosa dengan DFS yang nyata | VALID + CATATAN | Pohon hanya dari 6 kategori bawaan | `engine` |
| I2 | Gejala mayor vs minor + ambang minimal gejala mayor | PERLU KEPUTUSAN | Tanpa sumber baru, dasar klasifikasi harus ditetapkan tim | `kb`, `engine` |
| I3 | Certainty Factor dengan bukti negatif | PERLU KEPUTUSAN | Tanpa gejala penyangkal baru; hanya jawaban "tidak" yang mungkin jadi bukti negatif | `engine` |
| I4 | Pencarian semantik (embedding) untuk NLP | VALID + CATATAN | Hanya memetakan ke 70 gejala bawaan; typo ditangani I6; turun ke prioritas opsional | `nlp` |
| I5 | CF_user dinamis dari kata keterangan intensitas/frekuensi | VALID + CATATAN | Tidak terpengaruh | `nlp`, `engine` |
| I6 | LLM cloud untuk mengatasi typo | DIPUTUSKAN (K1) | Peran: normalisasi teks lewat API cloud | `nlp` |
| I7 | Pertanyaan verifikasi aktif | VALID + CATATAN | Hanya jalur heuristik; jalur perbaikan KB tidak tersedia | `dialog` |
| I8 | CF pakar lewat AHP / Delphi | DI LUAR LINGKUP (K2) | Nilai bawaan dipertahankan dan ditandai belum divalidasi | `kb` |
| I9 | Dimensi durasi gejala | DIBATASI (K2) | Hanya informasi tambahan, tidak menahan diagnosa | `kb`, `dialog` |

**Fondasi (Fase 0) yang harus selesai lebih dulu:** perbaikan keselamatan **S1–S5** dan bug NLP **N1–N3** dari dokumen konteks, pin dependensi (hasil uji NLP berubah antar versi `saka-nlp`, N8), dan skema KB v2 (Bagian 3). Untuk K1 ditambah konfigurasi API key di backend dan mekanisme persetujuan pengguna sebelum fitur LLM aktif. Alasannya ada di Bagian 4.

---

## 2. Prinsip Lintas-Item

Aturan ini berlaku untuk semua item, dan harus ikut dituliskan di folder AI agent supaya dipatuhi manusia maupun agent:

1. **Data klinis tidak boleh dikarang.** Nilai `cf_pakar`, klasifikasi mayor/minor, ambang durasi, dan kontak darurat harus berasal dari rujukan resmi atau pakar. Setiap nilai menyimpan `sumber` dan `status_verifikasi`. Developer maupun AI agent yang tidak punya sumber boleh menyiapkan **wadah dan validasi**, bukan isinya. Sesuai K2, satu-satunya sumber adalah KB bawaan repo; nilai klinis tidak diganti dari sumber lain tanpa keputusan pemilik.
2. **Lapisan keselamatan berdiri sendiri.** Deteksi frasa berisiko tinggi (bunuh diri, menyakiti diri/orang lain) dan eskalasi ke bantuan darurat dievaluasi **sebelum dan terlepas dari** CF, embedding, maupun LLM. P12 tidak boleh ikut "terpangkas" oleh pruning DFS atau tertutup oleh pemilihan top-1.
3. **Pipeline teks berlapis dan pluggable.** `normalizer` (opsional; LLM cloud untuk koreksi typo, I6) → `extractor` (`lexicon` selalu tersedia; `embedding` opsional, I4). Setiap lapis opsional punya fallback; tanpa lapis opsional, sistem tetap berjalan dengan pipeline `lexicon` lama.
4. **Satu skala intensitas** dipakai bersama oleh asesmen manual dan chatbot (lihat I5).
5. **Setiap peningkatan harus punya tes.** Minimal: 30 skenario NLP lama (Lampiran B dokumen konteks) tetap dipertahankan, ditambah kasus baru per item.
6. **Tampilkan ketidakpastian dengan jujur.** Hasil adalah *screening*, bukan diagnosis. Perubahan skor tidak boleh membuat UI terdengar lebih pasti dari yang sebenarnya.

---

## 3. Skema KB v2 (dirancang sekarang, diisi bertahap)

Karena data akan dipindahkan dari `seed_data.py` dan DB biner ke berkas teks yang mudah di-merge (JSON/YAML), skema baru sebaiknya **sudah memuat kolom untuk semua item di bawah**, walaupun isinya belum lengkap. Kolom yang belum divalidasi ditandai, bukan diisi tebakan.

| Entitas | Field baru | Dipakai oleh | Catatan |
|---|---|---|---|
| Relasi diagnosa–gejala | `tipe` (`mayor`/`minor`/`belum_ditentukan`) | I2, I7 | Default `belum_ditentukan`; cara mengisinya menunggu keputusan I2 (K2) |
| Relasi diagnosa–gejala | `cf_pakar` | semua | **Nilai bawaan dipertahankan** (K2). Rentang tetap 0..1 kecuali tim memutuskan bukti negatif di I3 |
| Relasi diagnosa–gejala | `sumber`, `status_verifikasi` | I2, I8 | Semua nilai awal: `sumber = "bawaan repo"`, `status_verifikasi = "belum_tervalidasi"` |
| Diagnosa | `min_mayor` (opsional, per diagnosa) | I2 | Jangan satu angka global |
| Diagnosa | `kritis` (boolean) | I1, Prinsip 2 | P12 minimal |
| Diagnosa | `durasi_info` (teks, opsional) | I9 | Hanya informasi; tidak menahan diagnosa (K2) |
| Kata kunci / exemplar | `intensitas`, `keyakinan_cocok` terpisah dari `bobot` | I5 | Hasil pemisahan bobot lama |
| Tabel modifier | kata keterangan → nilai skala | I5 | Data, bukan hardcode |

---

## 4. Urutan Kerja yang Disarankan

Tabel prioritas pemilik menempatkan mayor/minor dan CF_user dinamis sebagai prioritas tinggi. Itu masuk akal, tetapi ada dua penyesuaian:

- **Fase 0 ditambahkan di depan.** Celah keselamatan (S1–S5) dan bug negasi/fuzzy (N1–N3) membuat hasil yang akan "dipercantik" oleh item-item di bawah menjadi tidak bisa dipercaya. Misalnya, I5 (CF_user dinamis) tidak ada gunanya selama "kurang nafsu makan" dibuang sebagai negasi (N1).
- **"Mudah" untuk I2 hanya berlaku untuk kodenya.** Mengubah rumus itu sederhana, tetapi klasifikasi mayor/minor untuk 70 gejala butuh dasar yang jelas, dan K2 menutup jalan sumber baru (lihat I2).
- **I6 (koreksi typo lewat LLM) masuk Fase 2** sesuai K1, setelah fondasinya siap: antarmuka `normalizer`, deteksi krisis yang independen, konfigurasi API key, dan persetujuan pengguna.

| Fase | Isi | Catatan |
|---|---|---|
| 0 | S1–S5, N1–N3, pin dependensi (`uv.lock`), skema KB v2, antarmuka `normalizer`/`extractor`, konfigurasi API key di backend, set tes lama dipindah ke `pytest` | Prasyarat semua item |
| 1 | I2 (mayor/minor), I5 (CF_user dinamis), I3 (CF negatif) | I2 dan I3 sama-sama mengganti rumus skor; kerjakan berurutan. Keduanya menunggu keputusan di Bagian 6 |
| 2 | I6 (LLM koreksi typo), I7 (pertanyaan aktif), I1 (pohon + DFS) | I1 memakai `tipe` dan `min_mayor` dari I2 untuk *gating* |
| 3 | I4 (embedding) | Opsional; tidak menutup celah KB seperti kata "cemas" |
| Ditunda | I8 (AHP/Delphi), I9 (durasi sebagai penentu diagnosa) | Di luar lingkup selama K2 berlaku |

**Pemetaan modul untuk kerja tim** (nama modul sementara, menunggu `architecture.md`): tiap item menyentuh satu atau dua modul. Pemisahan inilah yang mengurangi konflik merge.

| Modul sementara | Item | Catatan |
|---|---|---|
| `kb` (data dan skema) | I2, I8, I9 | Berkas data per diagnosa, bukan satu berkas besar |
| `engine` (inferensi) | I1, I2, I3 | Fungsi murni, mudah di-unit-test |
| `nlp` (ekstraktor) | I4, I5, I6 | Satu berkas per ekstraktor |
| `dialog` (state machine chatbot) | I7 | Dipisah dari route |

---

## 5. Tinjauan per Item

### I1. Pohon hierarki diagnosa dengan DFS yang nyata

**[USULAN PEMILIK]** Ganti iterasi linier dengan pohon hierarki diagnosa; telusuri secara depth-first cabang yang paling relevan.

**Tinjauan: VALID + CATATAN.**

- Sesuai temuan dokumen konteks (§8.4): di `engine.py` tidak ada traversal DFS, hanya satu `for` datar atas semua diagnosa [KODE].
- **Pohonnya sudah ada di data:** Kategori (6) → Diagnosa (12) → Gejala (70). Yang belum ada adalah algoritma yang menelusurinya. Contoh cabang "Mood vs Kepribadian vs Adaptasi" pada usulan **bukan** struktur KB sekarang (kategori saat ini: `mood`, `persepsi_diri`, `psikosis`, `sosial`, `perilaku`, `kritis`). Menambah "kepribadian" atau "adaptasi" berarti menambah cakupan klinis, itu keputusan terpisah.
- "Decision tree" di sini berarti **pohon pengetahuan yang disusun pakar**, bukan decision tree hasil pelatihan ML (C4.5/ID3 butuh dataset kasus berlabel yang tidak dimiliki proyek).
- Manfaat realistis dengan hanya 12 diagnosa: bukan kecepatan, tetapi **(a)** konsistensi klaim akademik, **(b)** jejak penalaran yang bisa ditampilkan (kategori → diagnosa → gejala yang memicu), **(c)** pruning pertanyaan.
- **Risiko:** pruning bisa menyembunyikan kondisi komorbid atau cabang kritis.

**Rancangan yang disarankan:**

- Node: `root → kategori → diagnosa → gejala (daun)`. DFS dengan *gating*: gejala mayor/pertanyaan skrining di tingkat kategori menentukan apakah turun ke diagnosa di bawahnya.
- Cabang `kritis` (P12) **dikecualikan dari pruning** dan selalu dievaluasi (Prinsip 2).
- Engine mengembalikan skor **dan** jejak penelusuran (`trace`) untuk ditampilkan.

**Kriteria selesai:**

- Traversal deterministik dan teruji unit; ada tes yang memastikan urutan kunjungan node.
- Pada kasus uji yang sama, peringkat diagnosa tidak lebih buruk daripada flat scan lama.
- P12 selalu dievaluasi pada semua jalur.
- API hasil memuat `trace`.

**Dampak keputusan pemilik (K2):** pohon dibangun hanya dari 6 kategori bawaan (`mood`, `persepsi_diri`, `psikosis`, `sosial`, `perilaku`, `kritis`). Cabang "Kepribadian" atau "Adaptasi" pada contoh usulan **tidak** ditambahkan.

### I2. Gejala mayor vs minor dan ambang minimal

**[USULAN PEMILIK]** Klasifikasikan gejala menjadi mayor (kritis) dan minor (penyerta); diagnosa baru dinyatakan bila minimal sekian gejala mayor terpenuhi. Contoh masalah: penyakit dengan 10 gejala, 3 di antaranya mayor, skor pasien dengan 3 gejala mayor hanya sekitar 30%.

**Tinjauan: VALID + CATATAN.**

- Masalahnya nyata dan sudah terukur [TERUJI]: P12 dengan satu gejala eksplisit ("Mengungkapkan keinginan untuk mengakhiri hidup", `cf_pakar` 1,00) hanya mendapat **20%**, tiga gejala **60%**. Penyebabnya pengali `rasio = cocok/total` yang menganggap semua gejala sama penting (dokumen konteks §8.3).
- **Mudah di kode, berat di data.** Tidak ada field mayor/minor di KB sekarang [KODE]. Klasifikasi 70 gejala tidak boleh ditebak. Setahu saya SDKI memang membedakan tanda/gejala mayor dan minor, dengan acuan mayor ditemukan pada kisaran 80–100% kasus untuk validasi diagnosa [PERLU DIVERIFIKASI terhadap dokumen SDKI]. Bila benar, informasi ini ada di sumber aslinya dan hilang saat KB di-seed; sumber itu yang harus dirujuk.
- **"SDKI/DSM-5" bukan dua sumber yang bisa dicampur.** KB sekarang berisi **diagnosa keperawatan SDKI** (mis. Defisit Perawatan Diri, Risiko Bunuh Diri), bukan gangguan DSM-5. Sesuai K2, kerangka acuan tetap diagnosa SDKI bawaan dan tidak dicampur dengan kerangka lain.
- **Ambang harus per diagnosa**, bukan satu angka global. P07, P08, P10 hanya punya 4 gejala; P05 punya 7; P02 punya 10.
- **P12 memerlukan kebijakan khusus:** dari sisi keselamatan, satu gejala eksplisit sebaiknya sudah memicu eskalasi terlepas dari skor. Gejala mana yang dihitung mayor ditetapkan pakar, bukan developer.

**Rancangan yang disarankan:**

- Field `tipe` pada relasi diagnosa–gejala dan `min_mayor` per diagnosa (Bagian 3).
- Keluaran per diagnosa berupa **status kualitatif** (mis. `terpenuhi` / `sebagian` / `tidak`) di samping persentase, supaya hasil tidak hanya bergantung pada angka.
- Selama `tipe = belum_ditentukan`, engine memakai perilaku lama dan menandai hasilnya sebagai "belum memakai klasifikasi pakar".

**Kriteria selesai:**

- Validator skema menolak `min_mayor` yang melebihi jumlah gejala mayor.
- Tes: skenario P12 satu gejala eksplisit **tidak** lagi berlabel "Rendah" setelah klasifikasi tersedia.
- Tes regresi untuk diagnosa yang belum diklasifikasi (perilaku lama tidak berubah diam-diam).

**Dampak keputusan pemilik (K2):** klasifikasi mayor/minor tidak bisa datang dari rujukan atau pakar baru. Tim perlu memilih salah satu opsi berikut (Bagian 6, no. 1):

1. **Pakai label yang sudah ada di materi SDKI bawaan**, bila tim memilikinya. Ini tidak dianggap sumber baru [PERLU DIVERIFIKASI].
2. **Ditetapkan tim sebagai keputusan desain**, dengan `status_verifikasi = belum_tervalidasi` dan alasan dicatat. Cukup untuk demo atau tugas, tetapi tidak boleh diklaim sebagai klasifikasi klinis.
3. **Diturunkan dari `cf_pakar` bawaan** (mis. gejala ber-CF tertinggi per diagnosa = mayor). Pemisahannya lemah karena 59 dari 70 nilai sudah ≥ 0,90, sehingga hasilnya bisa menyesatkan.
4. **Tunda I2** dan tangani risiko P12 lewat aturan eskalasi (Prinsip 2) tanpa mengubah rumus umum. Lebih kecil, tetapi tidak menyelesaikan akar masalah rasio gejala.

### I3. Certainty Factor dengan bukti negatif

**[USULAN PEMILIK]** Pakai rumus Shortliffe & Buchanan yang menangani CF negatif dan campuran: `CF1 + CF2(1 − CF1)` untuk dua positif, `CF1 + CF2(1 + CF1)` untuk dua negatif, dan `(CF1 + CF2) / (1 − min(|CF1|, |CF2|))` untuk tanda campuran.

**Tinjauan: PERLU KEPUTUSAN.**

- Rumus pada usulan **benar**, dan rumus kombinasi lama memang hanya valid untuk CF ≥ 0 [KODE].
- **Mengganti rumus saja tidak mengubah hasil apa pun**, karena sekarang tidak ada bukti negatif: semua `cf_pakar` positif dan jawaban "Tidak" bernilai 0 (tidak ada informasi, bukan penolakan) [KODE]. Dua keputusan desain yang harus diambil dulu:
  1. Apakah jawaban "tidak" yang eksplisit dihitung sebagai bukti negatif (`cf_user < 0`)? Hati-hati: penyangkalan atas gejala minor tidak boleh menenggelamkan gejala mayor.
  2. Apakah KB akan memuat **gejala penyangkal/pembeda** (`cf_pakar` negatif)? Itu butuh data pakar.
- **Rumus campuran tidak asosiatif**, sehingga hasilnya bisa bergantung pada urutan gejala bila dikombinasikan satu per satu. Pendekatan yang lazim: kumpulkan semua bukti positif menjadi `CF+`, semua bukti negatif menjadi `CF−`, lalu gabungkan sekali di akhir [PERLU DIVERIFIKASI terhadap referensi kuliah]:

```text
CF+ = kombinasi positif:  CF1 + CF2·(1 − CF1)  (iteratif)
CF− = kombinasi negatif:  CF1 + CF2·(1 + CF1)  (iteratif, nilai negatif)
CF  = (CF+ + CF−) / (1 − min(|CF+|, |CF−|))
```

- **Jangan menghitung ganda.** Pengali `rasio` lama secara implisit sudah menghukum gejala yang tidak dijawab. Bila `rasio` diganti oleh mayor/minor (I2) **dan** bukti negatif (I3), pastikan efeknya tidak menumpuk.
- Di chatbot, negasi NLP ("gak pusing") sekarang hanya **dibuang** [KODE]. Ini bisa dipetakan menjadi bukti negatif, setelah N1 dan N2 (bug negasi) diperbaiki.

**Kriteria selesai:**

- Tes properti: hasil CF tidak bergantung pada urutan gejala; selalu berada di rentang [−1, 1].
- Kasus: dua bukti positif + satu negatif memberi hasil yang dihitung tangan dan tercantum di tes.
- Dokumentasi keputusan 1 dan 2 di `architecture.md`.

**Dampak keputusan pemilik (K2):** tanpa gejala penyangkal baru dan tanpa `cf_pakar` negatif, satu-satunya sumber bukti negatif adalah **jawaban "tidak" eksplisit dari pengguna** (atau negasi yang terdeteksi NLP). Tim memutuskan apakah itu dihitung (Bagian 6, no. 2). Bila tidak, I3 tidak mengubah perilaku apa pun dan sebaiknya dikeluarkan dari backlog.

### I4. Pencarian semantik (embedding) untuk NLP

**[USULAN PEMILIK]** Tambahkan pencarian berbasis makna memakai Sentence-Transformers (mis. `paraphrase-multilingual-MiniLM-L12-v2` atau embedding IndoBERT), cosine similarity terhadap deskripsi gejala SDKI.

**Tinjauan: VALID + CATATAN.**

- Bukti celahnya nyata [TERUJI]: *"duniaku rasanya runtuh"* → **tidak ada gejala** terdeteksi.
- **Koreksi contoh:** *"hampa tak ada gairah hidup"* **sudah terdeteksi** sebagai `G36` (bobot 0,80) lewat kata kunci "hampa" [TERUJI]. Jadi contoh itu bukan celah. Celah sebenarnya adalah metafora yang murni tidak memakai kata kunci yang ada.
- **Celah yang lebih besar ada di KB, bukan di NLP:** kata "cemas" tidak memetakan ke gejala mana pun [TERUJI]. Diagnosa ANSIETAS (P01) di KB hanya berisi gejala fisik (napas pendek, nadi naik, mulut kering, dst.). Embedding hanya bisa menemukan gejala yang **ada** di KB; menambah gejala psikologis (cemas, khawatir berlebihan) butuh pakar.
- **Biaya teknis:** `paraphrase-multilingual-MiniLM-L12-v2` setahu saya mendukung bahasa Indonesia [PERLU DIVERIFIKASI], tetapi membawa dependensi `torch` dan model berukuran ratusan MB. Ini memengaruhi `uv sync`, ukuran image, dan memori saat deploy. IndoBERT mentah **bukan** model embedding kalimat; gunakan varian sentence-embedding bila memilih jalur IndoBERT.
- **Target pencocokan:** nama gejala sangat pendek ("Mulut kering") kurang baik sebagai satu-satunya target. Lebih baik memakai **kumpulan contoh kalimat/frasa per gejala**; 922 kata kunci yang sudah ada bisa jadi contoh awal.
- **Risiko false positive** di domain ini serius. Skor kemiripan sebaiknya dipetakan ke `keyakinan_cocok` yang rendah, dan gejala hasil embedding **diverifikasi dulu lewat pertanyaan ya/tidak** sebelum dihitung penuh.

**Rancangan yang disarankan:** `EmbeddingExtractor` di belakang antarmuka ekstraktor (Prinsip 3); indeks embedding dibangun saat *build* sebagai artefak yang **tidak di-commit**; hasilnya digabung dengan `lexicon` (ambil nilai terbesar).

**Kriteria selesai:**

- Set uji metafora berlabel dibuat (minimal belasan kalimat), dengan ambang kemiripan dikalibrasi terhadap set itu.
- 30 skenario lama tidak turun hasilnya.
- Aplikasi tetap berjalan bila model tidak tersedia (fallback ke `lexicon`).

**Dampak keputusan pemilik (K1/K2):** embedding hanya memetakan teks ke **70 gejala bawaan**, jadi celah KB seperti kata "cemas" tidak tertutup. Masalah typo kini ditangani I6, sehingga I4 hanya tinggal menjawab metafora dan sinonim, dan turun ke Fase 3 (opsional). I4 menambah dependensi berat (`torch`); bila metafora dianggap di luar lingkup, I4 bisa dilewati.

### I5. CF_user dinamis dari kata keterangan intensitas/frekuensi

**[USULAN PEMILIK]** Deteksi *adverbs of degree* untuk menentukan `CF_user` (kadang-kadang → 0,4; sering → 0,7; sangat/terus-menerus → 1,0), karena sekarang bobot gejala statis (default 0,8).

**Tinjauan: VALID + CATATAN.**

- Intensitas memang diabaikan [TERUJI]: *"kadang-kadang aku merasa pusing"* dan *"aku pusing banget terus-menerus setiap hari"* sama-sama menghasilkan `G09` = 0,85.
- **Koreksi premis:** `CF_user` di chatbot **bukan** statis 0,8. Nilainya adalah **`bobot` kata kunci** (rentang 0,70–1,00, mayoritas 0,80–0,85; fuzzy match dikali skor kemiripan). Nilai 0,8 hanya dipakai untuk jawaban "ya" pada pertanyaan verifikasi [KODE]. Masalah sebenarnya: satu angka `bobot` mencampur dua hal berbeda, yaitu **seberapa yakin kata itu menandakan gejala tertentu** (keyakinan cocok) dan **seberapa parah/sering gejalanya** (intensitas).
- **Selaraskan dengan skala manual**, jangan buat skala baru. Asesmen manual memakai 0,0 / 0,4 / 0,6 / 0,8 / 1,0 dengan makna "sesekali", "sering", "hampir setiap hari", "terus-menerus". Usulan memetakan "sering" → 0,7, nilai yang tidak ada di skala manual (di manual "sering terjadi" = 0,6). Satu skala bersama membuat hasil manual dan chatbot konsisten.
- **Hati-hati dengan "kurang":** kata ini modifier intensitas pada "kurang nafsu makan", tetapi saat ini diperlakukan sebagai negasi (N1). I5 bergantung pada perbaikan N1.
- Modifier tidak hanya intensitas: frekuensi (jarang, sering, setiap hari), derajat (agak, cukup, banget, parah), dan durasi ("sejak dua minggu"); yang terakhir jadi masukan I9.

**Rancangan yang disarankan:**

```text
cf_user = intensitas × keyakinan_cocok
  intensitas      ← tabel modifier (data): kadang → 0.4, sering → 0.6, hampir tiap hari → 0.8, terus-menerus → 1.0
  keyakinan_cocok ← bobot kata kunci (atau skor kemiripan untuk fuzzy/embedding)
```

Tabel modifier berupa **data** (berkas terpisah), bukan hardcode, supaya mudah dikoreksi oleh orang non-developer.

**Kriteria selesai:**

- Tes monoton: pasangan kalimat dengan intensitas berbeda menghasilkan `cf_user` berbeda dan berurutan.
- Skala yang dipakai chatbot identik dengan skala manual (satu sumber konstanta).
- Kalimat tanpa modifier tetap menghasilkan nilai bawaan yang terdokumentasi.

### I6. LLM cloud untuk mengatasi typo (keputusan K1)

**[USULAN PEMILIK, awal]** Hybrid: LLM mengekstrak gejala ke JSON, CF mendiagnosa. **[KEPUTUSAN K1]** LLM dipakai untuk menghindari typo pengguna dan dijalankan lewat cloud dengan API key.

**Tinjauan: DIPUTUSKAN.** Rancangan di bawah memakai interpretasi bahwa LLM hanya menormalisasi teks.

- **Masalah yang dijawab nyata dan terukur.** Salah ketik hanya ditangani `saka.normalize` dan fuzzy `SequenceMatcher`, dan fuzzy itu sendiri menghasilkan gejala palsu ("susah" ≈ "sua" → `G49`, temuan N3) [TERUJI]. Koreksi typo yang benar di depan pipeline mengurangi kebutuhan fuzzy yang longgar.
- **Peran LLM: `normalizer` (teks → teks).** Memperbaiki typo, memperluas singkatan, dan merapikan ejaan, **tanpa mengubah makna dan tanpa menambah informasi**. Keluarannya masuk ke `lexicon` yang tetap menentukan gejala. Diagnosa tetap deterministik dan bisa diaudit, dan kesalahan LLM terbatas pada teks yang bisa dibandingkan dengan aslinya.
- Bila nanti LLM juga diminta mengekstrak gejala ke JSON, itu keputusan terpisah dengan syarat: keluaran dibatasi ke daftar kode gejala yang tertutup, wajib menyertakan kutipan bukti dari teks pengguna, dan gejala berpengaruh besar diverifikasi ya/tidak.

**Wajib (konsekuensi cloud + API key):**

1. **Key hanya di backend** lewat environment variable. Frontend Vite tidak boleh memuatnya (`VITE_*` terbaca di browser). Frontend memanggil endpoint backend kita.
2. **Opt-in.** Teks pengguna dikirim ke pihak ketiga, jadi tampilkan pemberitahuan singkat dan beri pilihan menolak (chatbot tetap berjalan tanpa LLM, atau pakai asesmen manual). Jangan simpan dan jangan cetak teks ke log (dokumen konteks, S5). Kirim hanya pesan saat ini, bukan riwayat. Kebijakan retensi data penyedia API yang dipilih perlu dicek [TIDAK DIKETAHUI].
3. **Keselamatan.** Deteksi frasa krisis berjalan pada **teks asli** (dan juga pada hasil normalisasi), tanpa menunggu LLM (Prinsip 2). Normalizer tidak boleh "menghaluskan" kalimat berisiko.
4. **Prompt injection.** Teks pengguna adalah data, bukan instruksi. Prompt sistem tetap; keluaran divalidasi (hanya teks, rasio panjang wajar); bila menyimpang jauh dari teks asli, pakai teks asli.
5. **Fallback.** API gagal, timeout, kuota habis, atau pengguna menolak: pipeline lama (normalize + fuzzy) berjalan seperti biasa. Timeout dibuat pendek.
6. **Biaya dan penyalahgunaan.** Batas pemakaian per sesi, batas panjang input, dan cache tidak boleh menyimpan teks mentah.

**Kriteria selesai:**

- Antarmuka `normalizer` dengan implementasi `noop` (default dan fallback) dan `llm`.
- Tes dengan LLM di-*mock*: typo → teks terkoreksi → gejala benar; keluaran menyimpang → teks asli dipakai; timeout → fallback berjalan.
- Tes keselamatan: frasa krisis terdeteksi tanpa LLM.
- Tes keamanan: tidak ada API key di hasil build frontend (`dist/`); tidak ada teks pengguna di log.
- Skenario typo di 30 skenario lama tidak turun hasilnya.

### I7. Pertanyaan verifikasi aktif (information gain)

**[USULAN PEMILIK]** Ganti `gejala_tersisa[0]` dengan pemilihan gejala pembeda paling tajam antara dua kandidat teratas (mis. P01 65% vs P03 62%), konsepnya seperti Information Gain pada C4.5/ID3.

**Tinjauan: VALID + CATATAN, tetapi tidak bisa diterapkan seperti tertulis pada data sekarang.**

- Kutipan kode pada usulan akurat: verifikasi memang mengambil gejala pertama yang tersisa menurut urutan relasi di DB [KODE].
- **Tidak ada gejala yang dipakai bersama dua diagnosa** [TERUJI: 70 gejala, 70 relasi, tidak ada yang dibagi]. Artinya tidak ada "gejala pembeda antara P01 dan P03": setiap gejala hanya menaikkan skor satu diagnosa. Selain itu P01 (`mood`) dan P03 (`persepsi_diri`) berbeda kategori.
- Information gain/entropi (C4.5/ID3) memerlukan distribusi probabilitas atau **data kasus berlabel** yang tidak dimiliki proyek.

**Dua jalan:**

1. **Perbaiki KB** agar memuat gejala bersama/pembeda (butuh pakar), lalu pakai *expected information gain* dengan prior dari pakar. Ini jalur jangka panjang.
2. **Sekarang:** heuristik *expected score gain*. Untuk 2–3 kandidat teratas, pilih gejala belum ditanya dengan potensi kenaikan skor terbesar (`cf_pakar`, dan bobot lebih besar untuk gejala mayor setelah I2), bergantian antar kandidat bila skor berdekatan. Tidak perlu data baru.

**Tambahan:** aturan berhenti yang eksplisit (selisih top-1 dan top-2 melewati ambang, atau jumlah pertanyaan mencapai batas), dan **P12 tetap mendapat pertanyaan skrining** bila ada sinyal risiko, walaupun bukan kandidat teratas.

**Kriteria selesai:**

- Pemilihan pertanyaan deterministik dan teruji unit.
- Tidak pernah menanyakan gejala yang sudah terkumpul atau sudah ditanya.
- Jumlah pertanyaan dibatasi; aturan berhenti terdokumentasi.

**Dampak keputusan pemilik (K2):** jalur 1 (memperbaiki KB dengan gejala bersama/pembeda) **tidak tersedia** karena KB bawaan tidak diubah. Yang dikerjakan adalah jalur 2 (heuristik *expected score gain*).

### I8. CF pakar lewat AHP atau Delphi (DI LUAR LINGKUP, K2)

**[USULAN PEMILIK]** Dapatkan `cf_pakar` lewat kuesioner formal ke beberapa praktisi psikologi memakai AHP atau Delphi.

**Tinjauan: DI LUAR LINGKUP selama K2 berlaku.**

- Diagnosis masalahnya tepat, dengan angka yang sedikit berbeda dari usulan [TERUJI]: 70 nilai `cf_pakar`, rentang **0,86–1,00** (bukan 0,90–0,99); **59 dari 70** bernilai ≥ 0,90, **36** bernilai ≥ 0,95, dan **5** bernilai 1,00. Gejala tidak spesifik pun tinggi: "Sulit tidur / insomnia" = **0,96** dan "Sakit kepala berulang" = 0,92 untuk ANSIETAS.
- Mengumpulkan nilai dari pakar berarti **sumber data baru**, jadi tidak dikerjakan. Nilai bawaan dipertahankan.
- **Yang tetap dilakukan:** nilai ditandai `sumber = "bawaan repo"` dan `status_verifikasi = "belum_tervalidasi"` (Bagian 3); dokumentasi dan UI tidak menyajikan nilai CF sebagai konsensus pakar; keterbatasan ini dicatat sebagai batasan sistem di `PRD.md`.

**Kriteria selesai:** semua relasi punya `sumber` dan `status_verifikasi`; tidak ada teks di UI/README yang mengklaim validasi pakar.

### I9. Dimensi durasi gejala (DIBATASI, K2)

**[USULAN PEMILIK]** Tambah variabel durasi karena dalam psikiatri durasi menentukan (mis. ansietas/depresi minimal ≥ 2 minggu).

**Tinjauan: DIBATASI.**

- Arah benar: durasi saat ini tidak ditangkap sama sekali, baik di kuesioner manual maupun NLP [KODE].
- **Tanpa sumber baru, tidak ada ambang durasi yang sah** untuk menahan atau menggugurkan diagnosa. Contoh "≥ 2 minggu" pada usulan, setahu saya, adalah kriteria depresi mayor DSM-5, sedangkan gangguan cemas umum biasanya sekitar 6 bulan [PERLU DIVERIFIKASI]. Keduanya berada di luar KB bawaan (12 diagnosa SDKI). KB bawaan hanya memuat petunjuk durasi tersirat di teks rekomendasi, mis. ">6 bulan" pada P01 sebagai pemicu evaluasi medikasi [KODE], bukan ambang diagnosa.
- **Yang tetap boleh: durasi sebagai informasi, bukan penentu.** Manual: satu pertanyaan opsional "sudah berapa lama". Chatbot: ekstraksi frasa seperti "sejak dua minggu lalu" lewat tabel modifier (I5). Durasi ditampilkan di hasil sebagai konteks untuk disampaikan ke profesional, **tanpa mengubah skor dan tanpa menghapus diagnosa**.
- Kategori `kritis` dan psikosis tidak boleh ditahan oleh durasi.

**Kriteria selesai:** skema memuat `durasi_info` opsional; tes bahwa jawaban durasi tidak mengubah skor; tes bahwa tanpa data durasi perilaku sama seperti sebelumnya.

---

## 6. Keputusan Terbuka Tambahan

K1 dan K2 menutup beberapa pertanyaan di versi awal dokumen ini: kerangka acuan klinis (tetap SDKI bawaan), cakupan KB (tetap 12 diagnosa dan 70 gejala), dan pilihan LLM lokal atau cloud (cloud). Yang masih terbuka:

1. **Dasar klasifikasi mayor/minor tanpa sumber baru (I2):** pilih satu dari empat opsi di I2.
2. **Bukti negatif (I3):** apakah jawaban "tidak" eksplisit dihitung? Bila tidak, I3 dikeluarkan dari backlog.
3. **Skala intensitas tunggal (I5):** konfirmasi 0,4 / 0,6 / 0,8 / 1,0 sebagai skala bersama manual dan chatbot.
4. **Peran LLM (I6):** dokumen ini mengasumsikan koreksi typo (teks → teks) saja. Konfirmasi, atau perluas ke ekstraksi gejala.
5. **Penyedia dan model LLM, serta kebijakan data:** penyedia, model, batas pemakaian, teks persetujuan pengguna, dan kebijakan retensi.
6. **Durasi (I9):** dipertahankan sebagai informasi opsional, atau ditiadakan sama sekali.
7. **Backend (dari dokumen konteks, belum diputuskan):** Flask atau FastAPI. Memengaruhi struktur endpoint dan cara API key dikelola.

---

## Lampiran — Bukti Uji untuk Klaim di Dokumen Ini

Dijalankan pada `cerna.db` dan kode asli dari arsip. NLP: `proses_pesan_chatbot`.

| Input | Hasil (gejala: CF_user) | Dipakai di |
|---|---|---|
| `duniaku rasanya runtuh` | *(kosong)* | I4 |
| `hampa tak ada gairah hidup` | G36: 0,80 | I4 |
| `kadang-kadang aku merasa pusing` | G09: 0,85 | I5 |
| `aku pusing banget terus-menerus setiap hari` | G09: 0,85 | I5 |
| `sering merasa cemas dan sesak napas` | G01: 0,85; G42: 0,64 (kemungkinan fuzzy, 0,85 × 0,75; tidak relevan); "cemas" tidak memetakan ke gejala | I4 |

Statistik `cf_pakar` (tabel `penyakit_gejala`, n = 70): min 0,86; maks 1,00; nilai 1,00 = 5; ≥ 0,95 = 36; ≥ 0,90 = 59. Contoh nilai: ANSIETAS–"Sulit tidur / insomnia" 0,96; ANSIETAS–"Sakit kepala berulang" 0,92; RISIKO BUNUH DIRI–"Mengungkapkan keinginan untuk mengakhiri hidup" 1,00.

Skor P12 (rumus lama, [TERUJI]): hanya `G71` = 1,0 → 20,0%; `G71`+`G72`+`G73` = 1,0 → 60,0%.
