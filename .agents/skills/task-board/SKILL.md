---
name: task-board
description: Cara membaca dan memperbarui papan tugas .agents/docs/task.md tanpa membuat konflik merge, termasuk format ID tugas, penanda status, dan hubungan dengan PR. Gunakan saat memulai, menyelesaikan, atau menambah tugas.
---

# Papan tugas

`.agents/docs/task.md` adalah daftar tugas tunggal. Karena banyak orang menyuntingnya, aturannya ketat.

## Aturan

1. **Hanya ubah baris tugas Anda**, di PR yang sama dengan pekerjaannya. Jangan memindahkan atau memformat ulang baris lain.
2. Penanda: `[ ]` belum, `[~]` sedang/sebagian, `[x]` selesai, `[!]` terblokir keputusan (lihat tabel D-x).
3. Isi kolom **Owner** dengan handle GitHub saat mulai bekerja (hindari dua orang pada satu tugas).
4. Tugas baru: tambahkan di akhir bagian modul yang tepat dengan ID berikutnya. Jangan memakai ulang ID.
5. Tugas selesai hanya bila kriteria di kolom "Selesai bila" terpenuhi dan CI hijau.
6. Keputusan baru dari pemilik: perbarui tabel D-x di bagian bawah dan, bila perlu, `PRD.md` atau `architecture.md`.

## Rentang ID

`T-001…009` keselamatan, `T-010…019` NLP, `T-020…029` dialog, `T-030…039` engine, `T-040…049` KB/data,
`T-050…059` frontend, `T-060…069` ops, `T-090…099` fondasi (selesai).

Nama cabang: `feat/T-010-lexicon-port`. Judul PR menyebut ID tugasnya.
