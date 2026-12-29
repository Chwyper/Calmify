import { Link, useNavigate, useParams } from "react-router-dom";
import { Icon, LinkButton } from "../../components/Visuals";
import type { DetailDiagnosa } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { useAssessmentFlow } from "./AssessmentFlow";

const urgencyLabels: Record<string, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
  critical: "Perlu perhatian segera",
};

function StatusPanel({
  status,
  message,
}: {
  status: "loading" | "error";
  message?: string;
}) {
  return (
    <div
      role={status === "error" ? "alert" : "status"}
      className={`rounded-2xl border p-5 text-sm leading-6 ${
        status === "error"
          ? "border-cat-red/20 bg-cat-red-bg text-cat-red"
          : "border-line bg-white text-ink-muted"
      }`}
    >
      {status === "loading" ? "Memuat informasi dari layanan Calmify…" : `Informasi tidak dapat dimuat: ${message}`}
    </div>
  );
}

export function ResultPage() {
  const { categoryId = "" } = useParams();
  const { results } = useAssessmentFlow();
  const result = results[categoryId];

  if (!result) {
    return (
      <section className="relative isolate min-h-[70vh] bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl rounded-[28px] border border-line bg-white p-7 text-center shadow-[0_10px_40px_#33442208] sm:p-10">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light text-sage">
            <Icon name="book" className="h-6 w-6" />
          </span>
          <h1 className="font-display text-3xl">Hasil belum tersedia</h1>
          <p className="mt-4 text-sm leading-7 text-ink-muted">
            Hasil asesmen hanya tersedia setelah jawaban dikirim dan dihitung oleh layanan Calmify. Hasil tidak disimpan secara permanen dan tidak dapat dipulihkan setelah sesi halaman berakhir.
          </p>
          <div className="mt-7">
            <LinkButton to="/asesmen/kategori">Mulai asesmen</LinkButton>
          </div>
          <p className="mt-6 text-xs text-ink-muted">Skrining awal, bukan diagnosis medis.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-12 sm:px-6 sm:py-16">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light text-sage">
            <Icon name="spark" className="h-7 w-7" />
          </span>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-sage">HASIL ASESMEN</p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Ringkasan hasil skrining.</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-ink-muted">
            Hasil ini dihitung dari jawaban yang kamu berikan. Informasi di bawah bersifat skrining awal, bukan diagnosis medis.
          </p>
        </div>

        {result.krisis && (
          <section role="alert" className="mb-6 rounded-[24px] border border-cat-red/30 bg-cat-red-bg p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-cat-red">
                <Icon name="shield" className="h-6 w-6" />
              </span>
              <div>
                <h2 className="font-display text-2xl text-cat-red">Informasi bantuan segera</h2>
                <p className="mt-2 text-sm leading-6 text-cat-red">
                  Sistem menandai hasil yang memerlukan perhatian segera. Jika kamu merasa tidak aman, hubungi bantuan darurat setempat atau kunjungi IGD terdekat.
                </p>
                {result.krisis.kontak.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {result.krisis.kontak.map((contact, index) => (
                      <li key={`${contact.siapa}-${index}`} className="rounded-xl border border-cat-red/15 bg-white/70 p-4">
                        <p className="text-sm font-semibold text-ink">{contact.siapa}</p>
                        <p className="mt-1 text-sm leading-6 text-ink-muted">{contact.alasan}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}

        {result.hasil.length === 0 ? (
          <section className="rounded-[28px] border border-line bg-white p-7 text-center shadow-[0_10px_40px_#33442208] sm:p-10">
            <Icon name="heart" className="mx-auto h-10 w-10 text-sage" />
            <h2 className="mt-4 font-display text-2xl">Belum ada hasil yang dapat ditampilkan</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ink-muted">
              Tidak ada kecocokan yang dikembalikan oleh sistem untuk jawaban yang diberikan. Ini bukan bukti bahwa kamu tidak memiliki masalah; pertimbangkan berbicara dengan tenaga profesional jika kamu merasa perlu.
            </p>
          </section>
        ) : (
          <div className="grid gap-5">
            {result.hasil.map((item, index) => (
              <article
                key={item.kode}
                className="rounded-[26px] border border-line bg-white p-5 shadow-[0_6px_22px_#34473404] sm:p-7"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  <div className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage-light font-display text-lg text-sage">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-sage">{item.kode}</p>
                      <h2 className="mt-1 font-display text-2xl">{item.nama}</h2>
                      <p className="mt-2 text-xs text-ink-muted">
                        Data: {item.status_verifikasi.replaceAll("_", " ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <span className="rounded-full bg-sage-light px-3 py-1.5 text-xs font-medium text-sage">
                      Keyakinan {item.keyakinan.toFixed(2).replace(".", ",")}%
                    </span>
                    <span className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-muted">
                      Urgensi: {urgencyLabels[item.urgensi] ?? item.urgensi}
                    </span>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 rounded-2xl bg-paper p-4 text-sm sm:grid-cols-2">
                  <p className="text-ink-muted">Gejala cocok: <strong className="text-ink">{item.gejala_cocok} dari {item.total_gejala}</strong></p>
                  <p className="text-ink-muted">Rekomendasi: <strong className="text-ink">{item.rekomendasi.ringkas}</strong></p>
                </div>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-2xl text-xs leading-5 text-ink-muted">
                    Skor merupakan keluaran sistem pakar dan belum tentu mencerminkan penilaian klinis.
                  </p>
                  <Link
                    to={`/asesmen/diagnosa/${encodeURIComponent(item.kode)}`}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-medium text-sage transition hover:bg-sage-light"
                  >
                    Lihat informasi
                    <Icon name="arrow" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <section className="mt-7 rounded-[26px] border border-line bg-white p-6 shadow-[0_6px_22px_#34473404] sm:p-8">
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-sage">DUKUNGAN PROFESIONAL</p>
          <h2 className="font-display text-3xl leading-tight">
            Kamu tidak harus melalui semuanya sendirian.
          </h2>
          <p className="mt-3 text-sm leading-7 text-ink-muted">
            CALMIFY tidak menyediakan direktori kontak profesional. Berikut beberapa cara umum untuk mencari dukungan.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              ["Fasilitas kesehatan", "Tanyakan layanan kesehatan mental yang tersedia di fasilitas kesehatan setempat."],
              ["Psikolog atau psikiater", "Cari tenaga profesional berlisensi dan tanyakan pilihan layanan serta biayanya."],
              ["Bantuan segera", "Jika kamu atau orang lain berada dalam bahaya, hubungi layanan darurat setempat atau kunjungi IGD terdekat."],
            ].map(([title, description], index) => (
              <article key={title} className="rounded-2xl bg-paper p-4">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${index === 2 ? "bg-cat-red-bg text-cat-red" : "bg-sage-light text-sage"}`}>
                  <Icon name={index === 1 ? "heart" : "shield"} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-ink-muted">
            CALMIFY tidak memiliki direktori layanan, nomor kontak, atau afiliasi penyedia bantuan profesional.
          </p>
        </section>

        <div className="mt-8 flex justify-center">
          <LinkButton to="/asesmen">Kembali ke asesmen</LinkButton>
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-6 text-ink-muted">
          Hasil CALMIFY adalah skrining awal kesehatan mental, bukan diagnosis medis atau pengganti konsultasi dengan psikolog maupun psikiater.
        </p>
      </div>
    </section>
  );
}

export function DiagnosisDetailPage() {
  const { kode = "" } = useParams();
  const navigate = useNavigate();
  const diagnosis = useFetch<DetailDiagnosa>(`/api/diagnoses/${encodeURIComponent(kode)}`);

  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-12 sm:px-6 sm:py-16">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-7 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/80 px-4 text-sm font-medium text-sage transition hover:bg-sage-light"
        >
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          Kembali ke hasil
        </button>
        {diagnosis.status !== "ok" ? (
          <StatusPanel
            status={diagnosis.status}
            message={diagnosis.status === "error" ? diagnosis.message : undefined}
          />
        ) : (
          <article className="rounded-[28px] border border-line bg-white p-6 shadow-[0_10px_40px_#33442208] sm:p-9 md:p-12">
            {diagnosis.data.kritis && (
              <div role="alert" className="mb-6 rounded-2xl border border-cat-red/25 bg-cat-red-bg p-4 text-sm leading-6 text-cat-red">
                Informasi ini membutuhkan perhatian khusus. Jika kamu merasa tidak aman atau memerlukan bantuan segera, hubungi layanan darurat setempat atau kunjungi IGD terdekat.
              </div>
            )}
            <p className="text-xs font-semibold uppercase tracking-widest text-sage">{diagnosis.data.kode} · {diagnosis.data.kategori}</p>
            <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{diagnosis.data.nama}</h1>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-sage-light px-3 py-1.5 text-xs text-sage">
                Urgensi: {urgencyLabels[diagnosis.data.urgensi] ?? diagnosis.data.urgensi}
              </span>
              <span className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-muted">
                Data: {diagnosis.data.status_verifikasi.replaceAll("_", " ")}
              </span>
            </div>
            <p className="mt-7 text-sm leading-7 text-ink-muted sm:text-base">{diagnosis.data.deskripsi}</p>

            <section className="mt-9 border-t border-line pt-7">
              <h2 className="font-display text-2xl">Gejala dalam data Calmify</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {diagnosis.data.gejala.map((symptom) => (
                  <li key={symptom.kode} className="flex gap-3 rounded-xl bg-paper p-3 text-sm leading-6 text-ink-muted">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-sage" />
                    {symptom.nama}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-9 border-t border-line pt-7">
              <h2 className="font-display text-2xl">Informasi tindak lanjut</h2>
              <p className="mt-3 rounded-2xl bg-sage-light p-4 text-sm leading-6 text-ink">{diagnosis.data.rekomendasi.ringkas}</p>
              {diagnosis.data.rekomendasi.detail.length > 0 && (
                <ul className="mt-4 space-y-3">
                  {diagnosis.data.rekomendasi.detail.map((detail, index) => (
                    <li key={`${index}-${detail}`} className="flex gap-3 text-sm leading-6 text-ink-muted">
                      <Icon name="arrow" className="mt-1 h-4 w-4 shrink-0 text-sage" />
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
              {diagnosis.data.rekomendasi.hubungi.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {diagnosis.data.rekomendasi.hubungi.map((contact, index) => (
                    <div key={`${contact.siapa}-${index}`} className="rounded-xl border border-line p-4">
                      <p className="text-sm font-semibold text-ink">{contact.siapa}</p>
                      <p className="mt-1 text-sm leading-6 text-ink-muted">{contact.alasan}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <p className="mt-8 border-t border-line pt-6 text-xs leading-6 text-ink-muted">
              Informasi ini berasal dari data Calmify yang belum divalidasi sebagai diagnosis klinis. Hasil skrining bukan diagnosis medis; konsultasikan kekhawatiranmu dengan tenaga profesional.
            </p>
          </article>
        )}
      </div>
    </section>
  );
}
