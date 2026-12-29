import { Link } from "react-router-dom";
import { Icon, LinkButton } from "../../components/Visuals";

const methods = [
  {
    title: "Asesmen manual",
    icon: "book" as const,
    description:
      "Jawab pertanyaan yang tersedia dalam kategori pilihanmu. Jawaban diproses melalui sistem pakar Calmify.",
    details: ["Pertanyaan dari data Calmify", "Satu pertanyaan per layar", "Hasil dihitung oleh API"],
    to: "/asesmen/kategori",
    color: "bg-sage-light text-sage",
  },
  {
    title: "Asesmen chatbot",
    icon: "chat" as const,
    description:
      "Lihat ruang percakapan CALMIFY AI. Layanan chatbot belum tersedia pada versi ini.",
    details: ["Tidak ada balasan simulasi", "Tidak ada pesan yang dikirim", "Asesmen manual tetap tersedia"],
    to: "/chat",
    color: "bg-mint text-sage",
  },
];

export function AssessmentPage() {
  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-12 sm:px-6 sm:py-16">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <p className="mb-4 text-xs tracking-[0.18em] text-sage">SELANGKAH LEBIH DEKAT DENGAN DIRI</p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">
            Pilih cara yang <em className="text-sage">paling nyaman.</em>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-ink-muted sm:text-base">
            Setiap orang memiliki cara berbeda dalam memahami dirinya. Pilih pendekatan yang paling sesuai untukmu.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {methods.map((method) => (
            <article
              key={method.title}
              className="flex flex-col items-center rounded-[28px] border border-line bg-white p-6 text-center shadow-[0_10px_40px_#33442205] transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
            >
              <span className={`mb-6 flex h-20 w-20 items-center justify-center rounded-3xl ${method.color}`}>
                <Icon name={method.icon} className="h-9 w-9" />
              </span>
              <h2 className="font-display text-3xl">{method.title}</h2>
              <p className="mt-4 text-sm leading-7 text-ink-muted">{method.description}</p>
              <ul className="my-7 w-full max-w-sm space-y-4 text-left">
                {method.details.map((detail) => (
                  <li key={detail} className="flex items-center gap-3 text-sm text-ink-muted">
                    <Icon name="check" className="h-4 w-4 text-sage" />
                    {detail}
                  </li>
                ))}
              </ul>
              <LinkButton to={method.to} className="mt-auto">
                {method.title === "Asesmen manual" ? "Pilih asesmen manual" : "Lihat status chatbot"}
              </LinkButton>
            </article>
          ))}
        </div>
        <p className="mt-7 text-center text-xs leading-6 text-ink-muted">
          Semua hasil merupakan skrining awal, bukan diagnosis medis.
        </p>
        <div className="mt-5 text-center">
          <Link to="/#panduan" className="inline-flex min-h-10 items-center gap-2 text-sm text-sage hover:underline">
            <Icon name="book" className="h-4 w-4" />
            Baca panduan CALMIFY
          </Link>
        </div>
      </div>
    </section>
  );
}
