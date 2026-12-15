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
