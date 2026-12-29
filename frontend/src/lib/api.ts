/** Klien API tipis. Tipe di bawah ditulis manual sementara; T-055 menggantinya dengan hasil generate dari /openapi.json. */

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export type Health = { status: string; diagnosa: number; gejala: number; kata_kunci: number };

export type Kategori = {
  id: string;
  label: string;
  icon: string;
  deskripsi: string;
  warna: string;
  jumlah_pertanyaan: number;
  diagnosa: string[];
};

export type Pertanyaan = { kode: string; nama: string };

export type Kontak = { siapa: string; alasan: string };

export type Rekomendasi = {
  ringkas: string;
  detail: string[];
  hubungi: Kontak[];
};

export type GejalaKontribusi = {
  kode: string;
  nama: string;
  cf_pakar: number;
  cf_user: number;
  cf_gejala: number;
};

export type HasilDiagnosa = {
  kode: string;
  nama: string;
  keyakinan: number;
  gejala_cocok: number;
  total_gejala: number;
  status: string;
  trace: GejalaKontribusi[];
  urgensi: string;
  rekomendasi: Rekomendasi;
  status_verifikasi: string;
};

export type HasilAsesmen = {
  hasil: HasilDiagnosa[];
  krisis: { diagnosa: string; kontak: Kontak[] } | null;
};

export type ChatState = {
  gejala: Record<string, number>;
  menunggu: string | null;
  sudah_ditanya: string[];
  jumlah_verifikasi: number;
};

export type ChatRequest = {
  pesan: string;
  state?: ChatState;
  pakai_llm?: boolean;
};

export type ChatResponse = {
  balasan: string;
  state: ChatState;
  hasil: HasilDiagnosa[];
  krisis: { diagnosa: string; kontak: Kontak[] } | null;
};

export type DetailDiagnosa = {
  kode: string;
  nama: string;
  kategori: string;
  deskripsi: string;
  urgensi: string;
  kritis: boolean;
  gejala: Pertanyaan[];
  rekomendasi: Rekomendasi;
  status_verifikasi: string;
};
