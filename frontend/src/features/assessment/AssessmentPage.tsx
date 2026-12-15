import type { Kategori } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";

// Kelas ditulis utuh (bukan disusun dari string) agar terdeteksi Tailwind.
const accent: Record<string, string> = {
  amber: "bg-cat-amber-bg text-cat-amber",
  rose: "bg-cat-rose-bg text-cat-rose",
  purple: "bg-cat-purple-bg text-cat-purple",
  blue: "bg-cat-blue-bg text-cat-blue",
  orange: "bg-cat-orange-bg text-cat-orange",
  red: "bg-cat-red-bg text-cat-red",
};

/** Placeholder T-051: daftar kategori dari API. Kuesioner satu-pertanyaan-per-layar dan hasil belum dibuat. */
export function AssessmentPage() {
  const cats = useFetch<Kategori[]>("/api/categories");

  return (
    <section>
      <h1 className="text-3xl font-semibold">Asesmen manual</h1>
      <p className="mt-2 text-ink-mid">Pilih kategori yang paling sesuai dengan yang kamu rasakan.</p>

      {cats.status === "loading" && <p className="mt-6 text-ink-muted">Memuat…</p>}
      {cats.status === "error" && <p className="mt-6 text-cat-red">Gagal memuat kategori: {cats.message}</p>}
      {cats.status === "ok" && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {cats.data.map((c) => (
            <li key={c.id} className="rounded-lg border border-line bg-surface p-5">
              <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${accent[c.warna] ?? ""}`}>
                {c.jumlah_pertanyaan} pertanyaan
              </span>
              <h2 className="mt-3 text-lg font-semibold">{c.label}</h2>
              <p className="mt-1 text-sm text-ink-mid">{c.deskripsi}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
