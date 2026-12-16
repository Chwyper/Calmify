# Calmify — Konteks Proyek (Sistem Lama CERNA v2.0)

> **Fungsi dokumen ini:** menjelaskan sistem lama CERNA *yang sudah ada* secara lengkap, supaya manusia maupun AI agent yang bekerja di Project ini punya pemahaman yang sama sebelum melakukan rebuild.
> **Bukan** PRD dan bukan rencana arsitektur baru. Keduanya dibuat terpisah (`PRD.md`, `architecture.md`, `task.md`).

| Item | Isi |
|---|---|
| Sumber analisis | `CERNA-Expert-system-main.zip` (36 entri, berkas bertanggal 2026-06-10) |
| Tanggal analisis | 2026-12-12 |
| Repo asal (menurut README) | `github.com/Chwyper/CERNA-Expert-system` |
| Konteks | Tugas mata kuliah *Sistem Pakar & Bahasa Alamiah*, ITENAS Bandung, Kelompok 2, 2026 |
| Bahasa produk | Seluruh UI, knowledge base, dan kamus NLP berbahasa Indonesia |

**Label bukti** yang dipakai di dokumen ini, supaya pembaca tahu seberapa kuat sebuah klaim:

- **[KODE]** dibaca langsung dari source code atau data di arsip.
- **[TERUJI]** diverifikasi dengan menjalankan kode di sandbox (Python 3.12, Flask 3.1.3, Flask-SQLAlchemy 3.1.1, `saka-nlp` 0.3.1).
- **[README≠KODE]** klaim dokumentasi yang tidak cocok dengan kode.
- **[ANALISIS]** kesimpulan atau penilaian dari pembacaan kode, bukan fakta yang tertulis di repo.
- **[TIDAK DIKETAHUI]** informasi yang tidak ada di arsip dan perlu dikonfirmasi ke tim.

---

## 1. Ringkasan Singkat

CERNA adalah aplikasi web **sistem pakar berbasis aturan (rule-based)** untuk *screening* awal kondisi kesehatan mental. Sistem memuat **12 diagnosa** (dari standar SDKI, Standar Diagnosis Keperawatan Indonesia) dengan **70 gejala**. Tingkat keyakinan dihitung dengan **Certainty Factor (CF)**.

Ada tiga jalur penggunaan:

1. **Asesmen manual.** Pengguna memilih satu dari 6 kategori, lalu menjawab kuesioner gejala satu per satu dengan skala 5 tingkat. Hasilnya berupa daftar diagnosa beserta persentase keyakinan.
2. **Asesmen chatbot (NLP).** Pengguna bercerita bebas dalam bahasa Indonesia, termasuk bahasa gaul dan typo. Mesin NLP mengubah teks menjadi gejala, sistem mengajukan maksimal 2 pertanyaan verifikasi, lalu menampilkan 1 diagnosa teratas.
3. **Panel admin.** Pakar atau tim bisa mengubah knowledge base (diagnosa, gejala, nilai CF) dan kamus kata kunci NLP lewat UI, tanpa menyentuh kode.

**Tiga hal terpenting yang perlu diketahui sebelum rebuild** (rincian di Bagian 14):

- **Keselamatan.** Ada celah pada jalur risiko bunuh diri (P12): kontak darurat di database yang dikirim salah, kalimat ide bunuh diri tidak mengarah ke P12, dan tidak ada mekanisme *crisis override*. Semuanya [TERUJI].
- **"DFS" dan "forward chaining" hanya label.** Kode inferensi tidak mengandung traversal DFS maupun siklus forward chaining yang eksplisit (Bagian 8.4).
- **Tidak ada satu sumber kebenaran data.** Knowledge base ada di `seed_data.py`, di `cerna.db`, dan ditimpa oleh skrip; kamus NLP tersebar di 4 sumber (Bagian 15).

---

## 2. Tujuan, Pengguna, dan Batasan Domain

- **Tujuan produk:** membantu masyarakat mengenali kemungkinan kondisi mental sejak dini dan mengarahkan ke tindak lanjut (rekomendasi swadaya dan kontak profesional).
- **Pengguna:** masyarakat umum berbahasa Indonesia (tanpa login), dan admin (satu akun, hardcoded).
- **Disclaimer wajib** (ada di README, landing page, dan hasil asesmen): hasil adalah *screening awal*, **bukan diagnosis medis**, dan harus dikonsultasikan ke psikolog/psikiater.
- **Catatan domain [ANALISIS]:** tanda dan gejala SDKI aslinya dirancang untuk **pengamatan perawat**. Contohnya "Rambut kotor, gigi kotor, kulit berdaki" (G67), "Menatap satu arah tanpa alasan" (G47), dan "Keyakinan tidak sesuai realita" (G49). Kuesioner CERNA mengubahnya menjadi pertanyaan swa-lapor "Apakah Anda mengalami …?". Sebagian gejala kurang cocok untuk swa-lapor, terutama pada kategori psikosis dan perilaku. Ini perlu dipertimbangkan saat merancang ulang pertanyaan.
- **Kebenaran isi klinis tidak diverifikasi.** Pemetaan SDKI, nilai `cf_pakar`, dan teks rekomendasi diambil apa adanya dari repo. Nomor hotline dan kontak (mis. "119 ext 8", WhatsApp Into The Light, telepon Yayasan Pulih) **harus dicek ulang** sebelum dirilis [TIDAK DIKETAHUI].

---

## 3. Tech Stack Saat Ini

| Lapisan | Teknologi |
|---|---|
| Bahasa | Python. Berkas `.pyc` bernama `cpython-314`, jadi dikembangkan di Python 3.14. README hanya menulis "3.x". |
| Backend | Flask `>=3.0.0`, Flask-SQLAlchemy `>=3.1.0` |
| NLP | `saka-nlp >=0.2.3` (library NLP bahasa Indonesia: `normalize`, `tokenize`, `get_stopwords`, `analyze`) plus `difflib.SequenceMatcher` |
| Database | SQLite, file `cerna.db` di root repo (86 KB) |
| Frontend | Jinja2 server-side rendering. CSS ditulis **inline per template** (tanpa bundler, tanpa Tailwind/Bootstrap). JavaScript vanilla inline. Font Google: Lora dan Inter. |
| Sisa tak terpakai | `package-lock.json` berisi stub kosong (`"packages": {}`), tidak ada `package.json` |

**Tidak ada sama sekali:** `pyproject.toml`, lockfile Python, formatter/linter, CI, Dockerfile, `.env`/config terpisah, framework tes (hanya satu skrip tes kustom), migrasi database (Alembic).

---

## 4. Struktur Repositori Saat Ini

```text
CERNA-Expert-system-main/
├── app.py                     # SEMUA route (publik, admin, API), config, seeding, error handler (605 baris)
├── engine.py                  # Inference engine: CF kombinasi + jalankan_diagnosa (71 baris)
├── models.py                  # SQLAlchemy: Penyakit, Gejala, PenyakitGejala, KataKunci (82 baris)
├── nlp_engine.py              # Pipeline NLP chatbot + cache kata kunci (190 baris)
├── seed_data.py               # KNOWLEDGE_BASE (12 diagnosa) + KATEGORI (6) (468 baris)
├── nlp_seeder.py              # Auto-buat kata kunci dari nama gejala (akar kata)
├── inject_keyword.py          # Inject keyword_for_inject2.json ke DB (nama file hardcoded)
├── inject_keywords_slang.py   # Inject kamus slang (165 entri) ke DB
├── generate_json.py           # Membuat keyword_for_inject2.json dari data_map sinonim/slang
├── keyword_for_inject1.json   # 294 entri {gejala_kode, kata, bobot}
├── keyword_for_inject2.json   # 300 entri
├── update_db_contacts.py      # Menimpa kolom rekomendasi_hubungi semua penyakit berdasarkan urgensi
├── test_nlp.py                # 30 skenario uji NLP, menulis test_results.json
├── test_results.json          # hasil uji yang ikut di arsip (26/30 = 86,67%)
├── cerna.db                   # SQLite siap pakai (12 penyakit, 70 gejala, 922 kata kunci)
├── requirements.txt           # Flask, Flask-SQLAlchemy, saka-nlp (tanpa pin versi)
├── package-lock.json          # stub kosong
├── README.md
├── .gitignore                 # .venv/, /personal/, /.vscode/, /_context/, update_layout.py, fix_font.py, __pycache__/
├── __pycache__/               # ikut di arsip walau di-gitignore
└── templates/                 # 13 template Jinja2
    ├── base.html              # layout, CSS variable, header/footer, util kelas
    ├── index.html             # landing
    ├── pilih_metode.html      # pilih Manual vs Chatbot
    ├── asesmen_manual.html    # grid 6 kategori
    ├── asesmen.html           # kuesioner + hasil (JS besar inline)
    ├── chatbot.html           # UI chat (JS inline)
    ├── detail_penyakit.html   # detail diagnosa + rekomendasi + kontak
    ├── admin_login.html  admin_dashboard.html  admin_detail.html  admin_kata_kunci.html
    └── 404.html  500.html
```

Catatan:

- `README.md` menyebut `dfs.py` dan folder `_context/`. **`dfs.py` tidak ada** (logika sebenarnya di `engine.py`) [README≠KODE]. `_context/` di-gitignore sehingga isinya (catatan pengembangan dan prompt) **tidak tersedia** di arsip [TIDAK DIKETAHUI].
- Karena arsip berasal dari unduhan GitHub (`-main`), `cerna.db` dan `__pycache__` kemungkinan besar ter-track di git. **File biner `.db` yang ter-commit adalah sumber konflik merge** ketika banyak orang mengubah data.
- `.gitignore` menyebut `update_layout.py` dan `fix_font.py`, yaitu skrip lokal yang tidak ikut.

---

## 5. Arsitektur dan Alur Request

```mermaid
flowchart LR
  B[Browser] -->|HTML| T[Jinja2 templates]
  B -->|POST /diagnosa| E[engine.jalankan_diagnosa]
  B -->|POST /api/chat| C[app.api_chat state machine]
  C --> N[nlp_engine.proses_pesan_chatbot]
  N --> K[(KataKunci cache + DB)]
  C --> E
  E --> D[(SQLite: Penyakit, Gejala, PenyakitGejala)]
  A[Admin UI] -->|fetch PUT/POST/DELETE| API["/admin/api/*"]
  API --> D
  API -. invalidate cache .-> K
```

- Arsitektur **monolit satu file `app.py`**: routing, logika dialog chatbot, CRUD admin, dan seeding semuanya di satu berkas.
- Tidak ada pemisahan layer (route → service → repository). Logika dialog chatbot (state machine) berada langsung di dalam fungsi route `api_chat`.
- State percakapan chatbot disimpan di **Flask session (cookie bertanda tangan di sisi klien)**, bukan di server atau database.

---

## 6. Knowledge Base

### 6.1 Statistik [TERUJI]

| Metrik | Nilai |
|---|---|
| Kategori | 6 |
| Diagnosa (penyakit) | 12 (`P01`–`P12`) |
| Gejala unik | **70** (kode `G01`–`G75`, dengan kode `G05`, `G06`, `G07`, `G08`, `G29` tidak dipakai) |
| Relasi diagnosa–gejala | 70 (jumlah sama dengan gejala unik) |
| Rentang `cf_pakar` | 0,86 – 1,00 |
| Kata kunci NLP | 922 |

- **[README≠KODE]** README dan `index.html` menulis "75 gejala". Yang benar 70 (kode terbesar G75, tetapi 5 kode kosong).
- **Setiap gejala hanya milik satu diagnosa.** Tidak ada gejala yang dipakai bersama oleh dua diagnosa atau lebih. Konsekuensinya dibahas di Bagian 8.3.
- Tabel `penyakit_gejala` mendukung relasi banyak-ke-banyak, tetapi datanya tidak memakai kemampuan itu.

### 6.2 Kategori (6)

| ID | Label | Diagnosa di dalamnya | Jumlah pertanyaan | Warna UI |
|---|---|---|---|---|
| `mood` | Gangguan Suasana Hati & Emosi | P01, P02, P05 | 24 | amber |
| `persepsi_diri` | Gangguan Persepsi & Harga Diri | P03, P04, P09 | 18 | rose |
| `psikosis` | Gejala Psikotik | P06, P07 | 10 | purple |
| `sosial` | Gangguan Fungsi Sosial | P10 | 4 | blue |
| `perilaku` | Gangguan Perilaku | P08, P11 | 9 | orange |
| `kritis` | Kondisi Darurat | P12 | 5 | red |

Setiap kategori punya `label`, `icon` (path SVG), `deskripsi`, dan `warna`. **Kategori didefinisikan di `seed_data.py` (kode Python), bukan di database**, sehingga admin tidak bisa mengubahnya lewat UI.

### 6.3 Diagnosa (12)

| Kode | Nama | Kategori | Urgensi | Jumlah gejala | Kode gejala |
|---|---|---|---|---|---|
| P01 | ANSIETAS | mood | medium | 7 | G01–G04, G09–G11 |
| P02 | KETIDAKBERDAYAAN | mood | medium | 10 | G12–G21 |
| P03 | GANGGUAN CITRA TUBUH | persepsi_diri | medium | 9 | G22–G28, G30, G31 |
| P04 | HARGA DIRI RENDAH SITUASIONAL | persepsi_diri | low | 4 | G32–G35 |
| P05 | KEPUTUSASAAN | mood | high | 7 | G36–G42 |
| P06 | HALUSINASI | psikosis | high | 6 | G43–G48 |
| P07 | WAHAM | psikosis | high | 4 | G49–G52 |
| P08 | PERILAKU KEKERASAN | perilaku | high | 4 | G53–G56 |
| P09 | HARGA DIRI RENDAH KRONIS | persepsi_diri | medium | 5 | G57–G61 |
| P10 | ISOLASI SOSIAL | sosial | medium | 4 | G62–G65 |
| P11 | DEFISIT PERAWATAN DIRI | perilaku | medium | 5 | G66–G70 |
| P12 | RISIKO BUNUH DIRI | kritis | **critical** | 5 | G71–G75 |

Daftar lengkap gejala beserta `cf_pakar` ada di **Lampiran A**.

### 6.4 Struktur satu entri diagnosa

```python
"P01": {
  "nama_penyakit": "ANSIETAS",
  "kategori": "mood",
  "deskripsi": "…paragraf penjelasan…",
  "gejala": { "G01": {"nama": "Sering napas pendek", "cf_pakar": 0.90}, … },
  "rekomendasi": {
     "ringkas": "Teknik relaksasi dan manajemen stres",
     "detail":  ["poin edukatif/swadaya", …],              # list string
     "hubungi": [{"siapa": "Psikolog Klinis", "alasan": "…"}, …],  # list objek
     "urgensi": "medium"                                     # low | medium | high | critical
  }
}
```

---

## 7. Model Data (SQLAlchemy / SQLite)

```mermaid
erDiagram
  PENYAKIT ||--o{ PENYAKIT_GEJALA : memiliki
  GEJALA   ||--o{ PENYAKIT_GEJALA : dimiliki
  GEJALA   ||--o{ KATA_KUNCI : "dikenali lewat"
```

| Tabel | Kolom | Catatan |
|---|---|---|
| `penyakit` | `kode` (PK, str 10), `nama`, `kategori`, `deskripsi` (Text), `rekomendasi_ringkas`, `rekomendasi_detail` (Text berisi **JSON array**), `rekomendasi_hubungi` (Text berisi **JSON array objek**), `urgensi` (default `'medium'`) | JSON disimpan sebagai string dengan helper `get_detail/set_detail/get_hubungi/set_hubungi` |
| `gejala` | `kode` (PK), `nama` | |
| `penyakit_gejala` | `penyakit_kode` (PK+FK), `gejala_kode` (PK+FK), `cf_pakar` (Float, default 0.8) | Tabel asosiasi + bobot pakar. `cascade='all, delete-orphan'` dari kedua sisi. |
| `kata_kunci` | `id` (PK), `gejala_kode` (FK), `kata` (str 50), `bobot` (Float, default 0.8) | Kamus NLP. Tidak ada unique constraint pada `(gejala_kode, kata)`; keunikan hanya dijaga di kode aplikasi. |

Catatan:

- `Penyakit.to_dict()` mengembalikan struktur yang sama persis dengan `KNOWLEDGE_BASE`, dipakai untuk halaman admin dan endpoint ekspor.
- **Tidak ada tabel untuk** riwayat asesmen, pengguna, atau log. Tidak ada data pengguna yang disimpan di server (hanya kode gejala di cookie sesi).
- Nilai `urgensi` bertipe string bebas, tanpa enum atau constraint.
- Menghapus penyakit ikut menghapus baris relasinya, tetapi **baris `gejala` (dan kata kuncinya) tetap tertinggal sebagai yatim**.

---

## 8. Inference Engine (`engine.py`)

### 8.1 Rumus [KODE]

Untuk setiap diagnosa `P`:

```text
1. Untuk tiap gejala g milik P dengan CF_user(g) > 0:
       cf_i = CF_pakar(P, g) × CF_user(g)
2. CF_gabung = cf_1
   untuk i ≥ 2:  CF_gabung = CF_gabung + cf_i × (1 − CF_gabung)       # CF combine (MYCIN, nilai positif)
3. rasio      = jumlah_gejala_cocok / total_gejala_P
4. keyakinan  = round(CF_gabung × rasio × 100, 2)                       # persen
Diagnosa tanpa gejala cocok (CF_user = 0 semua) tidak dikembalikan.
```

`jalankan_diagnosa(user_inputs: dict[kode_gejala → cf_user], kode_penyakit_list=None)` mengembalikan list dict per diagnosa dengan field: `kode_penyakit`, `nama_penyakit`, `deskripsi`, `gejala_match`, `total_gejala`, `keyakinan`, `rekomendasi{ringkas, detail, hubungi, urgensi}`. Pengurutan dilakukan oleh pemanggil.

### 8.2 Contoh hitungan [TERUJI]

| Input (CF_user) | Hasil |
|---|---|
| P01, hanya `G11`=1,0 | **14,0%** (CF 0,98 × 1/7) |
| P01, `G11`+`G10`+`G09` = 1,0 | **42,85%** |
| P01, ketujuh gejala = 0,8 | **99,99%** |
| P12, hanya `G71` ("ingin mengakhiri hidup") = 1,0 | **20,0%** |
| P12, `G71`+`G72`+`G73` = 1,0 | **60,0%** |

### 8.3 Sifat dan keterbatasan rumus [ANALISIS]

1. **Pengali `rasio` bukan bagian dari CF baku.** Ini modifikasi tim. Karena `cf_pakar` semua ≥ 0,86, CF gabungan jenuh mendekati 1 hanya dengan 2–3 gejala, sehingga **skor praktis ditentukan oleh rasio cakupan gejala**. Diagnosa dengan sedikit gejala (4) mencapai persentase tinggi lebih cepat daripada diagnosa dengan banyak gejala (P02 punya 10).
2. **Gejala yang sangat spesifik tidak dihargai lebih.** P12 dengan satu gejala paling eksplisit ("Mengungkapkan keinginan untuk mengakhiri hidup", CF pakar 1,00) hanya menghasilkan 20%, yang di UI manual berlabel **"Signifikansi Rendah"** (UI: ≥70 tinggi, 40–69 sedang, <40 rendah).
3. **Tidak ada diferensiasi antar-diagnosa.** Karena tak ada gejala yang dipakai bersama, tidak ada mekanisme "gejala X mendukung A tapi melemahkan B".
4. **Urgensi tidak ikut menghitung skor.** Urgensi hanya dipakai untuk tampilan (warna kotak, kelas `urgency-critical`) dan pilihan kontak.
5. **Tidak ada bukti negatif.** Jawaban "tidak" sama dengan CF_user = 0, yaitu tidak berkontribusi. Tidak ada CF negatif.
6. Skala jawaban manual: **0,0 / 0,4 / 0,6 / 0,8 / 1,0** (Tidak mengalami, Sedikit, Cukup, Sangat, Selalu). Pada chatbot, jawaban "ya" pada verifikasi di-hardcode ke **0,8**.

### 8.4 Soal "DFS" dan "Forward Chaining" [README≠KODE] [ANALISIS]

README, landing page, dan layar loading menyebut "DFS inference engine". Brief proyek dari pemilik juga menyebut forward chaining dan DFS. **Di kode tidak ada:** tumpukan/rekursi DFS, penelusuran pohon, *working memory*, maupun siklus "pilih aturan lalu tembak (fire)".

Yang ada adalah satu putaran `for` datar atas semua diagnosa yang menjumlahkan bukti dari gejala yang cocok. Itu dapat disebut *data-driven* (gejala → diagnosa) secara longgar, tetapi bukan implementasi DFS atau forward chaining eksplisit. Struktur data sebenarnya sudah berbentuk pohon (**Kategori → Diagnosa → Gejala**), sehingga DFS bisa diimplementasikan secara nyata (mis. menelusuri kategori → diagnosa → gejala dengan *pruning*). **Keputusan** apakah rebuild mengimplementasikan algoritma tersebut secara nyata atau mengganti klaimnya perlu diambil tim, terutama karena ini tugas mata kuliah sistem pakar (Bagian 17).

---

## 9. Pipeline NLP (`nlp_engine.py`)

Fungsi utama `proses_pesan_chatbot(teks) → dict[kode_gejala → cf]`.

**Langkah:**

1. `teks.lower()` lalu `saka.normalize()` untuk normalisasi slang/singkatan.
2. **Tahap A, pencocokan frasa utuh.** Untuk **setiap** kata kunci di cache (922 entri), cari dengan regex berbatas kata `(?<!\w)kata(?!\w)` pada teks ternormalisasi. Tiap kemunculan dicek negasi. Bobot gejala = **maksimum** bobot dari semua kata kunci yang cocok.
3. **Tahap B, per token.** `saka.tokenize()`. Untuk tiap token:
   1. cek negasi dengan konteks;
   2. buang stopword (`saka.get_stopwords('id')`);
   3. cari akar kata (`saka.analyze(token)["root"]`);
   4. pencarian **eksak** `KataKunci.kata == akar` atau `== token` (**query DB per token**, tidak memakai cache);
   5. jika tidak ketemu, **fuzzy** dengan `SequenceMatcher` (ambang **0,75**, hanya untuk token **> 4 huruf**, hanya kata kunci satu kata, bobot dikali skor kemiripan).
4. Hasil: kamus `{kode_gejala: cf}` yang dipakai langsung sebagai `CF_user`.

**Negasi:** `is_negated_in_context(teks, posisi, kata_negasi)` menelusuri kata **mundur** dari posisi kata kunci sampai menemukan batas konteks, lalu mengecek apakah ada kata negasi.

- Kata negasi (20): `tidak, bukan, kurang, gak, enggak, ndak, nggak, belum, belom, tdk, ngga, gk, nggk, nggakk, nggakkk, kaga, kagak, nda, tak, jangan`.
- Batas konteks: `. , ? ! ; tapi tetapi dan lalu kemudian namun sedangkan meskipun`.

**Cache kata kunci:** variabel global `_keyword_cache`, dimuat sekali dari DB. `invalidate_keyword_cache()` dipanggil saat admin menambah atau menghapus kata kunci (hanya berlaku untuk satu proses).

**Statistik kamus [TERUJI]:**

| Metrik | Nilai |
|---|---|
| Total kata kunci | 922 |
| Kata kunci per gejala | min 8, maks 19, rata-rata ≈ 13,2 |
| Berupa frasa (≥2 kata) | 502 (≈ 54%) |
| Sebaran bobot | 0,85 → 437; 0,80 → 317; 0,90 → 94; 0,95 → 33; 0,75 → 27; 0,70 → 8; 1,00 → 5; 0,78 → 1 |
| Kata ambigu lintas gejala | `tubuh` & `orang` (masing-masing 8 gejala), `putus`, `bicara`, `aktivitas` (4 gejala), dst. |

**Kelemahan terverifikasi** (rincian di Bagian 14): kata "kurang" memicu negasi, batas konteks tanda baca tidak bekerja, fuzzy match pada kata kunci pendek ("susah" ≈ "sua"), serta kata kunci noise hasil auto-seed ("serta", "orang", "tubuh").

---

## 10. Alur Dialog Chatbot (`POST /api/chat`)

**State di Flask session** (cookie): `gejala_terkumpul` (`{kode: cf}`), `tunggu_konfirmasi_gejala` (kode gejala yang sedang ditanyakan), `gejala_sudah_ditanya` (list kode).

**Alur per pesan:**

```text
pesan kosong → minta cerita
│
├─ sedang menunggu konfirmasi?
│    ├─ kata YA  {ya, iya, y, benar, betul, sering, banget, hooh} → gejala_terkumpul[pending] = 0.8
│    ├─ kata TIDAK {tidak, enggak, nggak, bukan, tdk, gak, jarang, ngga} → lanjut tanpa menambah
│    └─ lainnya → batalkan konfirmasi, proses sebagai teks biasa lewat NLP
│
├─ jika NLP tidak menemukan gejala & bukan jawaban konfirmasi:
│    ├─ basa-basi (kata sapaan, pesan < 30 karakter) → balasan sapaan acak
│    ├─ sinyal "selesai" ({sudah, cukup, selesai, itu saja, …}) & memori ada → langsung diagnosa
│    ├─ memori ada → "Oke, aku catat. Ada keluhan lain?"
│    └─ memori kosong → "Aku belum menangkap gejalanya…"
│
├─ gabungkan gejala baru ke memori (ambil CF maksimum)
├─ jalankan_diagnosa(semua gejala terkumpul) → urut menurun → ambil TOP-1
│
├─ jika keyakinan top-1 > 0:
│    ├─ (keyakinan < 85  ATAU  gejala_match < 3)  DAN  pertanyaan_verifikasi < 2
│    │      → tanyakan gejala pertama dari diagnosa itu yang belum terkumpul/ditanya
│    └─ selain itu → balasan final + kartu hasil (top-1), link ke /penyakit/<kode>
└─ jika keyakinan = 0 → "gejalanya masih terlalu umum"
```

**Perilaku penting yang perlu diketahui:**

- Chatbot hanya menampilkan **satu diagnosa teratas** (tidak ada alternatif).
- Setelah hasil final, `gejala_terkumpul` **tidak dikosongkan**; hanya status konfirmasi dan daftar pertanyaan yang di-reset. Gejala lama terbawa ke diagnosa berikutnya sampai pengguna menekan tombol **Reset Topik** (`POST /api/chat/reset`).
- Urutan pertanyaan verifikasi mengikuti urutan relasi di DB, bukan gejala yang paling informatif.
- Balasan berisi HTML (`<b>…</b>`, `<br>`) dan dirender dengan `innerHTML`.
- Server menulis (`print`) teks pengguna yang sudah dinormalisasi ke konsol. Ini perlu diperhatikan dari sisi privasi karena isinya curhat kesehatan mental (Bagian 14).

---

## 11. Alur Asesmen Manual

1. `/pilih_metode` → kartu *Asesmen Manual* atau *Asesmen Chatbot*.
2. `/asesmen` → grid kategori. Tiap kartu menampilkan jumlah pertanyaan dan perkiraan waktu (`max(1, n//3)–max(2, n//2)` menit).
3. `/asesmen/<kategori_id>` → halaman intro, lalu **satu pertanyaan per layar** dengan progress bar. Pertanyaan = gabungan gejala unik dari semua diagnosa dalam kategori, diurutkan berdasarkan kode. Teks pertanyaan: *"Apakah Anda mengalami atau merasakan **{nama gejala}**?"* dengan 5 pilihan (0,0 / 0,4 / 0,6 / 0,8 / 1,0).
4. Submit → `POST /diagnosa` dengan body `{G01: "0.8", …, "__penyakit_kode_list": [...]}`. Hasil diurutkan menurun.
5. UI menampilkan semua diagnosa dengan keyakinan > 0. Yang pertama diberi label "Kemungkinan Utama", sisanya "Alternatif n". Level tampilan: **≥70 Tinggi, 40–69 Sedang, <40 Rendah**. Tiap kartu menampilkan *pip* gejala cocok, rekomendasi detail, dan daftar kontak. Jika tak ada yang > 0 tampil "Tidak Ada Indikasi Klinis".

Inkonsistensi kecil: halaman intro menulis "sekitar 5–10 menit" hardcoded, sedangkan grid kategori menghitung waktu dari jumlah pertanyaan.

---

## 12. Referensi Route dan API

### 12.1 Publik

| Method | Path | Fungsi |
|---|---|---|
| GET | `/` | Landing page |
| GET | `/pilih_metode` | Pilih metode asesmen |
| GET | `/asesmen` | Daftar kategori |
| GET | `/asesmen/<kategori_id>` | Kuesioner manual (redirect ke `/` jika kategori tidak valid) |
| POST | `/diagnosa` | JSON `{kode_gejala: cf_user, "__penyakit_kode_list": [...]}` → list diagnosa terurut. **Tidak ada validasi input**; nilai non-numerik menyebabkan error 500. |
| GET | `/chatbot` | UI chat |
| POST | `/api/chat` | Body `{pesan}` → `{status, balasan, hasil}` |
| POST | `/api/chat/reset` | Bersihkan memori sesi chat |
| GET | `/penyakit/<p_kode>` | Detail diagnosa (gejala, urgensi, edukasi, kontak) |

### 12.2 Admin (semua di balik `@admin_required` kecuali login)

| Method | Path | Fungsi |
|---|---|---|
| GET/POST | `/admin/login` | Form login (cek username/password hardcoded) |
| GET | `/admin/logout` | Keluar |
| GET | `/admin` | Dashboard daftar diagnosa |
| GET | `/admin/penyakit/<kode>` | Halaman edit satu diagnosa |
| POST | `/admin/api/penyakit` | Tambah diagnosa (kode, nama, kategori, deskripsi, ringkas, urgensi) |
| PUT | `/admin/api/penyakit/<kode>` | Ubah nama (di-uppercase), kategori, deskripsi, `rekomendasi_ringkas`, urgensi |
| DELETE | `/admin/api/penyakit/<kode>` | Hapus diagnosa |
| POST | `/admin/api/penyakit/<kode>/gejala` | Tambah/relasikan gejala (kode, nama, `cf_pakar` 0–1) |
| PUT | `/admin/api/penyakit/<kode>/gejala/<g>` | Ubah nama gejala dan/atau `cf_pakar` |
| DELETE | `/admin/api/penyakit/<kode>/gejala/<g>` | Hapus relasi (minimal 1 gejala tersisa) |
| GET | `/admin/api/export` | Ekspor seluruh KB sebagai JSON |
| GET | `/admin/kata_kunci` | Kamus NLP, dikelompokkan per gejala (accordion, filter) |
| POST | `/admin/kata_kunci/add` | Tambah/perbarui bobot kata kunci (form), invalidate cache |
| POST | `/admin/kata_kunci/delete/<id>` | Hapus kata kunci, invalidate cache |

Error handler: `404.html`, `500.html`.

### 12.3 Yang **tidak** bisa dilakukan admin lewat UI/API [KODE]

- Mengubah `rekomendasi_detail` dan `rekomendasi_hubungi` (hanya lewat `seed_data.py` atau skrip).
- Mengelola kategori.
- Menambahkan gejala baru **tidak otomatis** membuat kata kunci NLP, sehingga gejala itu tidak bisa terdeteksi chatbot sampai kata kunci ditambah manual.
- Melihat riwayat perubahan (tidak ada audit log).

---

## 13. Frontend dan Design Tokens

**Karakter visual:** tenang, hangat, bernuansa "sage green"; latar krem dengan *mesh gradient* hijau lembut dan tekstur noise tipis; tipografi **Lora** (serif, judul) dan **Inter** (isi); sudut membulat besar; animasi `fadeUp`.

| Token | Nilai | | Token | Nilai |
|---|---|---|---|---|
| `--bg` | `#FBF9F6` | | `--amber` / bg | `#B8860B` / `#FEF3CD` |
| `--surface` | `#FFFFFF` | | `--rose` / bg | `#C0545A` / `#FDECEC` |
| `--border` | `#E8E4DD` | | `--purple` / bg | `#7C5CBF` / `#F0EBF8` |
| `--sage` | `#4A7C6F` | | `--blue` / bg | `#3A6EA5` / `#E8F0F9` |
| `--sage-light` | `#EBF4F1` | | `--orange` / bg | `#C4714F` / `#FBF0EB` |
| `--sage-mid` | `#6A9E90` | | `--red` / bg | `#C0392B` / `#FDEDEC` |
| `--ink` / `-mid` / `-muted` / `-faint` | `#1E1E1E` / `#4A4845` / `#8C8882` / `#C8C4BE` | | `--radius-md` / `-lg` | `14px` / `20px` |

Komponen yang berulang (kandidat komponen di rebuild): header sticky + logo, tombol `btn-primary` / `btn-ghost`, kartu kategori, kartu pertanyaan (radio 5 opsi), progress bar, kartu hasil (dengan *pips*), kotak urgensi, kartu kontak, gelembung chat + indikator mengetik, modal + toast (admin), accordion kata kunci.

**Masalah frontend yang ditemukan [KODE]:**

- CSS didefinisikan inline per halaman dan diulang, sehingga tidak ada sistem komponen.
- `chatbot.html` memakai nama kelas bergaya Bootstrap (`row`, `col-lg-8`, `d-flex`, `rounded-pill`, `card-glass`, `btn-outline-sage`) padahal **Bootstrap tidak dimuat** di template mana pun, dan `card-glass`/`btn-outline-sage` tidak didefinisikan. Variabel `var(--dark)` juga tidak ada di `base.html`.
- Pesan pengguna dimasukkan dengan `innerHTML` (risiko XSS-ke-diri-sendiri).
- Breadcrumb `detail_penyakit.html` selalu menautkan ke "Chatbot", walau pengguna datang dari asesmen manual.

---

## 14. Masalah Diketahui, Risiko, dan Utang Teknis

### 14.1 Keselamatan (prioritas tertinggi untuk domain kesehatan mental)

| # | Temuan | Bukti |
|---|---|---|
| S1 | **Kontak darurat P12 (Risiko Bunuh Diri, `critical`) di `cerna.db` salah.** `update_db_contacts.py` hanya menganggap `['tinggi','high','berat','sangat tinggi']` sebagai urgensi tinggi, sehingga `critical` jatuh ke cabang "else" dan P12 mendapat kontak non-darurat (Puskesmas, Yayasan Pulih, Telemedisin). P05 (`high`) justru dapat kontak darurat. | [TERUJI] pada `cerna.db` yang dikirim. `seed_data.py` memuat kontak yang benar, tetapi DB sudah ditimpa. |
| S2 | **Kalimat ide bunuh diri tidak mengarah ke P12.** Input *"aku pengen mati aja, ngerasa jadi beban buat semua orang"* menghasilkan top-2: ISOLASI SOSIAL (46,64%) dan PERILAKU KEKERASAN (45,74%). Gejala `G71` ("ingin mengakhiri hidup") tidak terdeteksi; P12 hanya cocok 2 dari 5 gejala (`G73`, `G75`) dan tidak masuk dua teratas. Ada juga gejala noise (`G20`, `G50`, `G53`, `G54`, `G60`, `G63`, `G65`). | [TERUJI] |
| S3 | **Tidak ada *crisis override*.** Tidak ada daftar frasa berisiko tinggi yang langsung memunculkan bantuan darurat terlepas dari skor CF. Chatbot hanya menampilkan top-1 sehingga P12 mudah tertutup. | [KODE] |
| S4 | **Gejala paling eksplisit tetap berlabel "Rendah".** Lihat Bagian 8.3 poin 2 (P12 hanya `G71` → 20%). | [TERUJI] |
| S5 | **Log privasi.** `nlp_engine` mencetak teks curhat yang dinormalisasi dan hasil deteksi ke konsol server. Tidak ada kebijakan privasi atau persetujuan pengguna di UI. | [KODE] |

### 14.2 Kebenaran fungsional (NLP dan dialog)

| # | Temuan | Bukti |
|---|---|---|
| N1 | **"kurang" diperlakukan sebagai negasi.** *"aku kurang tidur dan kurang nafsu makan"* → tidak ada gejala terdeteksi, padahal itu keluhan nyata. | [TERUJI] |
| N2 | **Tanda baca tidak berfungsi sebagai batas konteks negasi.** *"aku tidak pusing. susah tidur banget"* dan *"aku tidak pusing, susah tidur banget"* → hasil kosong (negasi bocor lintas kalimat/klausa). Penyebabnya: teks dipecah dengan `split()`, sehingga token menjadi `pusing.` (menempel dengan titik) dan tidak pernah sama dengan `"."` di daftar batas. Hanya kata sambung (`tapi`, `dan`, dst.) yang bekerja. | [TERUJI] (perilaku). Penyebab = [ANALISIS] dari kode. |
| N3 | **Fuzzy match terlalu longgar pada kata kunci pendek.** Token "susah" cocok ke kata kunci "sua" (skor 0,75), sehingga kalimat tentang sulit tidur memunculkan `G49` (Waham) sebagai gejala palsu. Filter panjang hanya diterapkan ke token, bukan ke kata kunci. | [TERUJI] |
| N4 | **Kata kunci noise hasil auto-seed.** `nlp_seeder.py` memecah nama gejala menjadi akar kata tanpa penyaringan makna. Muncul kata seperti "serta" (G20), "orang", "tubuh" (masing-masing terhubung ke 8 gejala), "kepal". Ini sumber *false positive*. Ada 202 entri DB yang tidak berasal dari tiga sumber lain, konsisten dengan keluaran seeder ini. | [TERUJI] untuk kata-katanya; asal 202 entri = [ANALISIS] |
| N5 | **Pencarian eksak per token memanggil DB setiap kali** (tidak memakai cache yang sudah ada). | [KODE] |
| N6 | Memori gejala chatbot tidak dibersihkan setelah hasil final (Bagian 10). | [KODE] |
| N7 | Pertanyaan verifikasi bersifat satu arah (hanya "ya"/"tidak" → CF 0,8 tetap); ambang 85% dan 3 gejala di-hardcode. | [KODE] |
| N8 | **Hasil tes tidak stabil karena dependensi tidak di-pin.** `test_results.json` di repo: 26/30 lulus (86,67%; gagal: skenario 8, 10, 11, 27). Dijalankan ulang di sandbox dengan `saka-nlp` 0.3.1: **24/30 (80%)**, gagal: skenario 4, 6, 10, 11, 13, 27. Perbedaan versi `saka-nlp` mengubah hasil NLP. | [TERUJI] |

### 14.3 Keamanan aplikasi

- `SECRET_KEY = "cerna_secret_2026"` hardcoded; `app.run(debug=True)`.
- Kredensial admin `admin` / `admin123` ditulis **plaintext di `app.py` dan di README**. Tidak ada hashing, rate limiting, atau token CSRF pada form dan API admin.
- Endpoint publik `/diagnosa` tidak memvalidasi input.
- Cache kata kunci berupa variabel global, sehingga `invalidate_keyword_cache()` hanya berlaku di satu proses (tidak siap multi-worker).

### 14.4 Arsitektur dan kolaborasi tim (relevan dengan tujuan rebuild)

- `app.py` 605 baris berisi semuanya, sehingga **titik konflik merge utama** saat banyak orang mengedit.
- Data dan kode bercampur: knowledge base di Python (`seed_data.py`), kamus NLP di 2 JSON, 1 skrip slang berisi data, 1 dict data di `generate_json.py`, dan DB biner ter-commit.
- Skrip utilitas di root tanpa konvensi (mengimpor `app` untuk mendapat konteks Flask; nama file hardcoded).
- Tidak ada manajemen dependensi modern (tanpa `pyproject.toml`/lockfile), tidak ada CI, dan tes bukan berbasis framework.

### 14.5 Ketidakcocokan dokumentasi dan kode

| Dokumen menyatakan | Kenyataan |
|---|---|
| 75 gejala (README, landing) | 70 gejala |
| Ada `dfs.py` | Tidak ada; logika di `engine.py` |
| Algoritma DFS | Tidak ada traversal DFS (Bagian 8.4) |
| README menyebut skema direktori lama | Tidak memuat `engine.py`, `models.py`, `nlp_*.py`, chatbot, dan skrip data |
| Lisensi MIT (badge README) | Tidak ada berkas `LICENSE` di arsip |
| `generate_json.py`: bobot "bervariasi 0,7–0,95" | Kode memakai konstanta 0,85 |
| `inject_keyword.py` | Pesan error menyebut `inject1.json`, tetapi yang dibaca `inject2.json` |

---

## 15. Pipeline Data dan Skrip (cara DB dibentuk)

`cerna.db` terbentuk dari beberapa langkah yang **urutannya tidak didokumentasikan** [TIDAK DIKETAHUI]. Berdasarkan isi DB [TERUJI], keempat sumber kata kunci semuanya ada di dalamnya: 294 entri `keyword_for_inject1.json`, 300 entri `keyword_for_inject2.json`, 165 entri slang dari `inject_keywords_slang.py`, dan 202 entri lain yang tidak ada di ketiganya (konsisten dengan keluaran `nlp_seeder.py`, yaitu akar kata dari nama gejala). Totalnya 922 (ada tumpang tindih antarsumber).

| Skrip | Efek |
|---|---|
| `python app.py` | `db.create_all()` + `seed_database()` bila tabel `penyakit` kosong (memuat `KNOWLEDGE_BASE`) |
| `nlp_seeder.py` | Untuk tiap gejala: tokenisasi nama, buang stopword, ambil akar kata, simpan sebagai kata kunci bobot 0,8 |
| `inject_keyword.py` | Membaca `keyword_for_inject2.json` (hardcoded), menambah yang belum ada |
| `inject_keywords_slang.py` | Menambah kamus slang per gejala (dict di dalam skrip) |
| `generate_json.py` | Membangun `keyword_for_inject2.json` dari `data_map` sinonim/slang (bobot 0,85 seragam) |
| `update_db_contacts.py` | **Menimpa** `rekomendasi_hubungi` **semua** penyakit berdasarkan urgensi (sumber S1) |

Akibatnya, **isi DB berbeda dari `seed_data.py`** (khususnya kontak), dan seeding ulang dari nol tidak akan menghasilkan DB yang sama.

---

## 16. Pengujian

- `test_nlp.py` menjalankan **30 skenario** NLP: kalimat jelas, negasi (termasuk jarak jauh dan multi-negasi), slang, paragraf panjang, typo, kata kiasan, kontradiksi waktu, spam huruf, emoji, campur bahasa Inggris, input tak bermakna, dll. Tiap skenario punya daftar gejala yang **harus** terdeteksi dan yang **tidak boleh** terdeteksi.
- Lampiran B memuat seluruh skenario dan status hasilnya, sehingga bisa langsung dipindahkan menjadi kasus uji `pytest` di rebuild.
- **Tidak ada tes untuk** engine CF, rute Flask, halaman admin, maupun alur dialog chatbot.

---

## 17. Implikasi untuk Rebuild

**Permintaan yang sudah ditetapkan pemilik proyek:**

1. Struktur proyek diubah agar **mudah dikerjakan beberapa orang** (merge lebih mudah).
2. Frontend memakai **Vite + Tailwind CSS**.
3. Python memakai **uv**.
4. Ada **folder khusus AI agent** berisi skill dan dokumentasi (`PRD.md`, `architecture.md`, `task.md`) yang bisa dibaca Claude, opencode, Zed agent, dan Antigravity.
5. **LLM dipakai untuk mengatasi typo pengguna**, dijalankan lewat **cloud dengan API key**. Syarat dan rancangannya ada di `CALMIFY_REBUILD_IMPROVEMENTS.md` (Bagian 0 dan I6).
6. **Sumber gejala dan diagnosa tetap bawaan** (12 diagnosa, 70 gejala, nilai `cf_pakar` apa adanya), tanpa menambahkan sumber baru.

Usulan peningkatan sistem (mayor/minor, CF negatif, CF_user dinamis, dsb.) beserta hasil tinjauannya ada di `CALMIFY_REBUILD_IMPROVEMENTS.md`.

**Hal yang sebaiknya dipertahankan (nilai inti sistem lama):**

- Domain dan data: 12 diagnosa, 70 gejala, nilai `cf_pakar`, teks deskripsi dan rekomendasi, struktur Kategori → Diagnosa → Gejala.
- Dua mode asesmen (manual dan chatbot) serta panel admin untuk mengelola KB dan kamus NLP.
- Pipeline NLP: normalisasi slang, frasa utuh, negasi berbasis konteks, fuzzy matching, plus 30 skenario uji (diperbaiki, tidak dibuang).
- Disclaimer "bukan diagnosis medis" dan identitas visual (palet sage, Lora/Inter), yang bisa diterjemahkan menjadi token Tailwind (Bagian 13).

**Hal yang perlu diperbaiki atau diputuskan:**

- Seluruh temuan **S1–S5** (keselamatan) sebelum fitur baru apa pun.
- Pisahkan data (KB, kamus) dari kode ke format yang diff-friendly (mis. JSON/YAML per diagnosa), supaya tidak ada DB biner di git dan konflik merge berkurang. DB dibangun dari data tersebut.
- Pecah `app.py` menjadi modul per tanggung jawab, termasuk memindahkan logika dialog chatbot keluar dari route.
- Pin dependensi (uv lockfile) agar hasil NLP reproducible.

**Keputusan terbuka untuk tim (belum dijawab di arsip):**

> Butir 1–7 di bawah masih terbuka. Keputusan terbuka yang lahir dari usulan peningkatan ada di Bagian 6 `CALMIFY_REBUILD_IMPROVEMENTS.md`.

1. **Backend:** tetap Flask atau pindah (mis. FastAPI)? Vite hanya mengurus frontend, jadi harus ada API JSON yang jelas dan batas yang tegas antara frontend dan backend.
2. **Algoritma:** implementasikan DFS/forward chaining secara nyata atau ubah klaimnya (Bagian 8.4)? Ini berdampak pada nilai tugas dan arsitektur engine.
3. **Rumus skor:** pertahankan pengali `rasio` atau ganti? Perlu aturan khusus untuk gejala berisiko tinggi (P12).
4. **Database:** SQLite cukup, atau perlu server DB? Dan apakah riwayat asesmen akan disimpan (ada implikasi privasi)?
5. **Bahasa pertanyaan:** apakah gejala SDKI ditulis ulang menjadi pertanyaan swa-lapor yang awam (Bagian 2)?
6. **Kontak darurat:** siapa yang memverifikasi dan memelihara daftar nomor/layanan?
7. Apakah isi folder `_context/` (catatan dan prompt pengembangan) tersedia untuk dilampirkan?

---

## 18. Glosarium

| Istilah | Arti di proyek ini |
|---|---|
| Penyakit / diagnosa | Satu diagnosa keperawatan jiwa SDKI (P01–P12). Nama tabel dan variabel memakai kata "penyakit". |
| Gejala | Tanda/gejala (G01–G75) yang menjadi fakta input sistem pakar. |
| `cf_pakar` | Bobot keyakinan pakar bahwa gejala menunjukkan diagnosa (0–1), tersimpan di `penyakit_gejala`. |
| `cf_user` | Tingkat keyakinan/keparahan dari jawaban pengguna (0, 0,4, 0,6, 0,8, 1,0) atau bobot kata kunci hasil NLP. |
| Kata kunci | Kata/frasa yang memetakan teks bebas ke satu gejala, dengan `bobot`. |
| Urgensi | `low`, `medium`, `high`, `critical`; memengaruhi tampilan dan kontak, bukan skor. |
| SDKI | Standar Diagnosis Keperawatan Indonesia, acuan diagnosa dan gejala. |
| Keyakinan | Persentase akhir diagnosa (`CF_gabung × rasio × 100`). |
| Verifikasi | Pertanyaan ya/tidak tambahan dari chatbot sebelum menampilkan hasil. |

---

## Lampiran A — Daftar Gejala per Diagnosa

Format: `kode — nama gejala (cf_pakar)`. Dihasilkan langsung dari `seed_data.py`.

### P01 — ANSIETAS  (`mood`, urgensi `medium`)

- `G01` — Sering napas pendek (0.90)
- `G02` — Nadi dan tekanan darah naik (0.95)
- `G03` — Mulut kering (0.90)
- `G04` — Anoreksia (tidak nafsu makan) (0.91)
- `G09` — Sakit kepala berulang (0.92)
- `G10` — Sulit tidur / insomnia (0.96)
- `G11` — Berkeringat berlebih (0.98)

### P02 — KETIDAKBERDAYAAN  (`mood`, urgensi `medium`)

- `G12` — Merasa tidak mampu mengendalikan situasi (0.92)
- `G13` — Merasa tidak dapat menghasilkan sesuatu (0.99)
- `G14` — Frustrasi terhadap ketidakmampuan beraktivitas (0.98)
- `G15` — Ragu-ragu terhadap peran diri sendiri (0.96)
- `G16` — Mengungkapkan ketidakmampuan merawat diri (0.93)
- `G17` — Tidak mampu mencari informasi perawatan diri (0.91)
- `G18` — Tidak berpartisipasi dalam pengambilan keputusan (0.93)
- `G19` — Enggan mengungkapkan perasaan sebenarnya (0.99)
- `G20` — Ketergantungan pada orang lain disertai iritabilitas (0.98)
- `G21` — Gagal mempertahankan pendapat saat mendapat perlawanan (0.98)

### P03 — GANGGUAN CITRA TUBUH  (`persepsi_diri`, urgensi `medium`)

- `G22` — Hilangnya bagian tubuh (akibat amputasi/operasi) (1.00)
- `G23` — Perubahan bentuk atau fungsi anggota tubuh (1.00)
- `G24` — Menyembunyikan atau memamerkan bagian tubuh bermasalah (0.96)
- `G25` — Menolak melihat bagian tubuh tertentu (0.99)
- `G26` — Menolak menyentuh bagian tubuh tertentu (0.98)
- `G27` — Aktivitas sosial menurun drastis (0.95)
- `G28` — Mengungkapkan rasa malu atau bersalah tentang tubuh (0.98)
- `G30` — Sering mengucapkan hal negatif tentang diri sendiri (1.00)
- `G31` — Kesulitan membuat keputusan sehari-hari (0.98)

### P04 — HARGA DIRI RENDAH SITUASIONAL  (`persepsi_diri`, urgensi `low`)

- `G32` — Menjelek-jelekkan atau meremehkan diri sendiri (0.98)
- `G33` — Mengucapkan hal-hal negatif tentang diri (0.90)
- `G34` — Menyalahkan diri atas masalah (sebelumnya evaluasi diri positif) (1.00)
- `G35` — Kesulitan membuat keputusan (0.98)

### P05 — KEPUTUSASAAN  (`mood`, urgensi `high`)

- `G36` — Mengungkapkan hidup terasa tanpa harapan atau hampa (0.95)
- `G37` — Sering mengeluh dan tampak murung (0.88)
- `G38` — Kurang atau tidak mau berbicara sama sekali (0.90)
- `G39` — Ekspresi wajah datar atau tumpul (afek datar) (0.92)
- `G40` — Menarik diri dari lingkungan sosial (0.89)
- `G41` — Tidak ada selera makan atau makan berlebihan (0.87)
- `G42` — Bersikap pasif, tidak bersemangat dalam aktivitas (0.86)

### P06 — HALUSINASI  (`psikosis`, urgensi `high`)

- `G43` — Mendengar suara bisikan tanpa sumber nyata (0.98)
- `G44` — Melihat bayangan atau objek yang tidak ada (0.95)
- `G45` — Berbicara sendiri tanpa lawan bicara nyata (0.96)
- `G46` — Mondar-mandir atau gelisah tanpa tujuan jelas (0.90)
- `G47` — Menatap satu arah tanpa alasan (0.93)
- `G48` — Konsentrasi buruk, mudah teralihkan (0.88)

### P07 — WAHAM  (`psikosis`, urgensi `high`)

- `G49` — Keyakinan tidak sesuai realita (kebesaran/curiga) (0.97)
- `G50` — Curiga berlebihan terhadap orang di sekitar (0.94)
- `G51` — Bicara berlebihan atau melompat-lompat topik (0.88)
- `G52` — Wajah tegang, ekspresi tidak sesuai konteks (0.86)

### P08 — PERILAKU KEKERASAN  (`perilaku`, urgensi `high`)

- `G53` — Mengancam atau mengumpat dengan kata-kata kasar (0.96)
- `G54` — Menyerang orang lain atau merusak barang (0.99)
- `G55` — Mata melotot, tangan mengepal, wajah memerah (0.95)
- `G56` — Postur tubuh kaku dan sangat tegang (0.90)

### P09 — HARGA DIRI RENDAH KRONIS  (`persepsi_diri`, urgensi `medium`)

- `G57` — Berjalan menunduk, postur tubuh lemah (0.88)
- `G58` — Kontak mata minimal atau menghindari kontak mata (0.91)
- `G59` — Berbicara pelan, lirih, dan tidak tegas (0.89)
- `G60` — Bergantung penuh pada keputusan orang lain (0.90)
- `G61` — Menilai diri negatif atau merasa tidak berguna secara kronis (0.95)

### P10 — ISOLASI SOSIAL  (`sosial`, urgensi `medium`)

- `G62` — Menyatakan ingin sendirian, tidak mau bergaul (0.93)
- `G63` — Menolak berinteraksi dengan orang lain (0.95)
- `G64` — Tidak ada kontak mata saat berinteraksi (0.88)
- `G65` — Malas atau tidak mau beraktivitas bersama orang lain (0.90)

### P11 — DEFISIT PERAWATAN DIRI  (`perilaku`, urgensi `medium`)

- `G66` — Mengatakan malas mandi atau tidak mampu merawat diri (0.93)
- `G67` — Rambut kotor, gigi kotor, kulit berdaki (0.97)
- `G68` — Kuku panjang dan kotor (0.92)
- `G69` — Pakaian kotor, tidak rapi, atau tidak sesuai (0.90)
- `G70` — Makan berceceran atau tidak mampu makan sendiri (0.88)

### P12 — RISIKO BUNUH DIRI  (`kritis`, urgensi `critical`)

- `G71` — Mengungkapkan keinginan untuk mengakhiri hidup (1.00)
- `G72` — Mencari atau mengumpulkan benda-benda berbahaya (0.99)
- `G73` — Membuat surat wasiat atau berpamitan kepada orang-orang (0.98)
- `G74` — Euforia mendadak setelah periode depresi berat (0.95)
- `G75` — Merasa tidak berharga atau menjadi beban bagi orang lain (0.93)

---

## Lampiran B — Skenario Uji NLP (30)

Kolom **Repo** = status di `test_results.json` bawaan repo. Kolom **Ulang** = hasil saya menjalankan ulang `test_nlp.py` (Python 3.12, `saka-nlp` 0.3.1). "Harus ada" = gejala yang wajib terdeteksi; "Tidak boleh" = gejala yang tidak boleh terdeteksi.

| # | Skenario | Input | Harus ada | Tidak boleh | Repo | Ulang |
|---|---|---|---|---|---|---|
| 1 | Kasus Ideal (Kalimat Jelas) | `aku sering sakit kepala banget dan akhir-akhir ini sulit tidur` | G09, G10 | - | lulus | lulus |
| 2 | Logika Negasi (Tidak / Bukan) | `saya tidak pusing dan gak susah tidur, tapi nafas agak sesak` | G01 | G09, G10 | lulus | lulus |
| 3 | Bahasa Gaul, Angka, & Kapitalisasi Acak | `aku tu akhir2 ini sering banget SUSAH tidur... trus dada suka berdebar gajelas gitu.` | G10, G02 | - | lulus | lulus |
| 4 | Paragraf Panjang Curhatan | `Halo dok, perkenalkan saya Budi. Saya akhir-akhir ini tuh merasa gampang capek setiap habis kerja. Terus yang paling mengganggu itu SAKIT KEPALA banget gatau kenapa padahal udah istirahat cukup. Trus ya gitu dehhh... nafasku kadang suka sesak padahal nggak ada riwayat asma atau alergi debu. Terus malamnya itu sumpah SUSAH banget buat tidur nyenyak. Kira-kira saya sakit apa ya dok?` | G09, G10, G01 | - | lulus | **gagal** |
| 5 | Tanda Baca Berantakan dan Campur Kapitalisasi | `dok...tolong,,,dada,,suka,,BERDEBAR-DEBAR gajelas?!, pdhl tdk pusing...tp sulit...tidur. knp ya dok???!!` | G02, G10 | G09 | lulus | lulus |
| 6 | Multi-Negasi di Kalimat Kompleks | `hari ini saya tidak sesak nafas dan bukan pusing, cuma agak susah tidur aja` | G10 | G01, G09 | lulus | **gagal** |
| 7 | Typo Parah (Salah Ketik) | `dok kpla sya pusiiing bnget trs mual2 gtu, nafas jg sesek.` | G09, G01 | - | lulus | lulus |
| 8 | Kata Kiasan / Bahasa Gaul / Sinonim | `perut saya rasanya eneg, kepala mumet banget muter-muter, terus dada deg-degan.` | G09, G02 | - | **gagal** | lulus |
| 9 | Negasi Jarak Jauh (Long-Distance Negation) | `saya tidak pernah merasa dada saya itu berdebar dok.` | - | G02 | lulus | lulus |
| 10 | Kontradiksi Waktu (Dulu vs Sekarang) | `seminggu lalu emang pusing, tapi sekarang udah nggak pusing lagi, cuma tinggal susah tidur aja.` | G10 | G09 | **gagal** | **gagal** |
| 11 | Pemisahan Gejala Bertumpuk Tanpa Spasi | `sakitkepala banget dok, trus dada.berdebar.` | G09, G02 | - | **gagal** | **gagal** |
| 12 | Pengulangan Kata Gejala Berlebihan | `pusing pusing pusing banget nih dok, kepala rasanya pusing.` | G09 | - | lulus | lulus |
| 13 | Fuzzy Typo + Negasi | `saya sebenernya nggk puuusiing kok, cuma agak seseeek nafas aja.` | G01 | G09 | lulus | **gagal** |
| 14 | Kalimat Pertanyaan | `halo dok, apakah normal kalau akhir-akhir ini saya selalu merasa susah tidur ya?` | G10 | - | lulus | lulus |
| 15 | Tanda Baca / Simbol Ekstrem | `aduhhh @#$sakit*&kepala!! banget dan sEsAK%^&* nafas` | G09, G01 | - | lulus | lulus |
| 16 | Kelebihan Spasi | `saya      merasa        pusing      dan   dada     berdebar` | G09, G02 | - | lulus | lulus |
| 17 | Typo Alay (Karakter + Angka) | `s4kit k3pala b4nget dok, susah tidurr` | G10 | - | lulus | lulus |
| 18 | Negasi Super Jauh (10+ Kata) | `saya sama sekali tidak pernah memiliki riwayat penyakit sesak nafas dok.` | - | G01 | lulus | lulus |
| 19 | Kata Mirip tapi Beda Makna | `cuaca hari ini sangat panas ya dok.` | - | G01 | lulus | lulus |
| 20 | Deskripsi Singkat Padat | `pusing, mual, susah tidur` | G09, G04, G10 | - | lulus | lulus |
| 21 | Emoji dan Emotikon | `aduh kepalaku pusing banget T_T, rasanya mual x_x` | G09, G04 | - | lulus | lulus |
| 22 | Bahasa Campur / Slang Inggris | `literally pusing banget today dok, totally gak bisa tidur` | G09 | G10 | lulus | lulus |
| 23 | Input Satu Kata Saja | `mual` | G04 | - | lulus | lulus |
| 24 | Huruf Kapital (All Caps) | `SUSAH TIDUR DARI KEMARIN DOK TOLONG SAYA SESAK` | G10, G01 | - | lulus | lulus |
| 25 | Konteks Medis Ekstra (Noise) | `saya habis operasi usus buntu bulan lalu, tapi sekarang keluhannya cuma mual aja.` | G04 | - | lulus | lulus |
| 26 | Typo Ekstrem di Kata Negasi | `saya sebenernya nggakkk pusing dok.` | - | G09 | lulus | lulus |
| 27 | Spam Huruf / Tarikan Kata | `pusinggggggg bangettttttttt dokkkk` | G09 | - | **gagal** | **gagal** |
| 28 | Kalimat Kontradiktif Lintas Kalimat | `kemarin sih dada berdebar. tapi hari ini udah sembuh dan gak berdebar lagi.` | G02 | - | lulus | lulus |
| 29 | Rentetan Gejala Beruntun | `pusing dan mual terus sesak nafas` | G09, G04, G01 | - | lulus | lulus |
| 30 | Input Tanpa Makna Tersembunyi (Angka/Simbol Semata) | `12345 !@#$% ^&*()` | - | G01, G02, G04, G09, G10 | lulus | lulus |

Ringkasan: repo **26/30 (86.67%)**; dijalankan ulang **24/30 (80.0%)**.
