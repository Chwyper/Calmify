import { Link } from "react-router-dom";
import { Flower, Icon, LinkButton } from "../../components/Visuals";

export type SupportPageKind =
  | "guide"
  | "recommendations"
  | "contacts"
  | "privacy"
  | "report"
  | "diagnosis"
  | "complete";

const pages: Record<
  SupportPageKind,
  { eyebrow: string; title: string; description: string; icon: "book" | "heart" | "shield" | "leaf" }
> = {
  guide: {
    eyebrow: "PANDUAN CALMIFY",
    title: "Mulai dengan ritmemu sendiri.",
    description: "Informasi singkat tentang cara menggunakan CALMIFY dan memahami batasan hasil skrining.",
    icon: "book",
  },
  recommendations: {
    eyebrow: "INFORMASI TINDAK LANJUT",
    title: "Langkah selanjutnya dimulai dari pemahaman.",
    description: "Informasi personal hanya ditampilkan berdasarkan hasil asesmen yang dihitung oleh layanan Calmify.",
    icon: "leaf",
  },
  contacts: {
    eyebrow: "DUKUNGAN PROFESIONAL",
    title: "Kamu tidak harus melalui semuanya sendirian.",
    description: "CALMIFY tidak menyediakan direktori kontak profesional. Berikut beberapa cara umum untuk mencari dukungan.",
    icon: "heart",
  },
  privacy: {
    eyebrow: "PRIVASI & KEAMANAN",
    title: "Ruang yang menghargai privasimu.",
    description: "Berikut penjelasan tentang bagaimana fitur yang tersedia saat ini menggunakan informasi yang kamu masukkan.",
    icon: "shield",
  },
  report: {
    eyebrow: "LAPORAN ASESMEN",
    title: "Laporan tidak disimpan.",
    description: "Hasil asesmen hanya tersedia setelah dihitung dan tetap berada di halaman selama sesi aplikasi berlangsung.",
    icon: "book",
  },
  diagnosis: {
    eyebrow: "INFORMASI CALMIFY",
    title: "Tidak ada diagnosis yang dibuat.",
    description: "CALMIFY adalah alat skrining awal. Informasi kondisi hanya ditampilkan dari hasil asesmen yang dihitung oleh sistem.",
    icon: "shield",
  },
  complete: {
    eyebrow: "TERIMA KASIH",
    title: "Satu langkah untuk dirimu.",
    description: "Terima kasih sudah meluangkan waktu untuk memahami apa yang kamu rasakan.",
    icon: "heart",
  },
};

const guideSteps = [
  ["Pilih metode", "Pilih asesmen manual. Chatbot belum tersedia pada versi ini."],
  ["Pilih kategori", "Kategori dan pertanyaan dimuat langsung dari layanan Calmify."],
  ["Jawab pertanyaan", "Pilih nilai yang paling sesuai untuk setiap pertanyaan."],
  ["Tinjau hasil", "Jawaban dikirim ke endpoint asesmen untuk dihitung. Hasil bukan diagnosis."],
];

function SupportHeader({ page }: { page: SupportPageKind }) {
  const content = pages[page];
  return (
    <div className="mb-10 text-center sm:mb-12">
      <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light text-sage">
        <Icon name={content.icon} className="h-7 w-7" />
      </span>
      <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-sage">{content.eyebrow}</p>
      <h1 className="mx-auto max-w-3xl font-display text-4xl leading-tight sm:text-5xl">{content.title}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-ink-muted sm:text-base">{content.description}</p>
    </div>
  );
}

function GuideContent() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {guideSteps.map(([title, description], index) => (
          <article key={title} className="rounded-[24px] border border-line bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-light font-display text-lg text-sage">
              0{index + 1}
            </span>
            <h2 className="mt-5 text-sm font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
          </article>
        ))}
      </div>
      <div className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-7">
        <h2 className="font-display text-2xl">Hal yang perlu kamu ketahui</h2>
        <ul className="mt-4 space-y-3 text-sm leading-6 text-ink-muted">
          <li className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-sage" />Hasil merupakan skrining awal dan bukan diagnosis medis.</li>
          <li className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-sage" />Hasil dihitung berdasarkan jawaban yang diberikan pada asesmen.</li>
          <li className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-sage" />Jika merasa tidak aman atau membutuhkan pertolongan segera, hubungi layanan darurat setempat atau kunjungi IGD terdekat.</li>
        </ul>
      </div>
    </>
  );
}

function RecommendationsContent() {
  return (
    <div className="mx-auto max-w-3xl rounded-[28px] border border-line bg-white p-6 shadow-[0_10px_40px_#33442208] sm:p-9">
      <p className="text-sm leading-7 text-ink-muted">
        Calmify tidak membuat rekomendasi klinis umum. Informasi tindak lanjut yang tersedia berasal dari data sistem dan ditampilkan setelah asesmen berhasil dihitung.
      </p>
      <div className="mt-6 rounded-2xl bg-sage-light p-5">
        <h2 className="text-sm font-semibold">Butuh dukungan?</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Kamu dapat mencari bantuan dari tenaga kesehatan mental berlisensi atau layanan kesehatan di daerahmu.
        </p>
      </div>
      <div className="mt-7">
        <LinkButton to="/asesmen">Pilih metode asesmen</LinkButton>
      </div>
    </div>
  );
}

function ContactsContent() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {[
        ["Fasilitas kesehatan", "Tanyakan layanan kesehatan mental yang tersedia di fasilitas kesehatan setempat."],
        ["Psikolog atau psikiater", "Cari tenaga profesional berlisensi dan tanyakan pilihan layanan serta biayanya."],
        ["Bantuan segera", "Jika kamu atau orang lain berada dalam bahaya, hubungi layanan darurat setempat atau kunjungi IGD terdekat."],
      ].map(([title, description], index) => (
        <article key={title} className="rounded-[24px] border border-line bg-white p-6">
          <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${index === 2 ? "bg-cat-red-bg text-cat-red" : "bg-sage-light text-sage"}`}>
            <Icon name={index === 1 ? "heart" : "shield"} />
          </span>
          <h2 className="mt-5 font-display text-2xl">{title}</h2>
          <p className="mt-3 text-sm leading-7 text-ink-muted">{description}</p>
        </article>
      ))}
      <p className="text-xs leading-5 text-ink-muted md:col-span-3">
        CALMIFY tidak memiliki direktori layanan, nomor kontak, atau afiliasi penyedia bantuan profesional.
      </p>
    </div>
  );
}

function PrivacyContent() {
  return (
    <div className="mx-auto max-w-3xl rounded-[28px] border border-line bg-white p-6 shadow-[0_10px_40px_#33442208] sm:p-9">
      <div className="space-y-6">
        {[
          ["Jawaban asesmen", "Saat hasil dihitung, jawaban dikirim ke backend Calmify melalui endpoint asesmen. Backend menghitung hasil dan aplikasi tidak menyimpan riwayat asesmen."],
          ["Hasil", "Hasil ditampilkan selama aplikasi berjalan dan disimpan sementara di memori halaman. Jika halaman dimuat ulang, hasil tersebut tidak tersedia lagi."],
          ["Chatbot", "Layanan chatbot belum tersedia. Kolom chat dinonaktifkan dan teks pribadi tidak dikirim."],
          ["Informasi sensitif", "Hindari memasukkan informasi yang dapat mengidentifikasi dirimu. CALMIFY bukan layanan darurat atau pengganti konsultasi profesional."],
        ].map(([title, description]) => (
          <section key={title} className="border-b border-line pb-5 last:border-0 last:pb-0">
            <h2 className="text-sm font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted">{description}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

function EmptySupportContent({ page }: { page: "report" | "diagnosis" | "complete" }) {
  const copy = {
    report: "Untuk melihat laporan, selesaikan asesmen dan hitung hasilnya. Hasil tidak dapat dipulihkan setelah sesi halaman berakhir.",
    diagnosis: "Tidak ada data diagnosis yang ditampilkan tanpa hasil asesmen dari sistem. Jika kamu sudah memiliki hasil, buka informasi dari halaman hasil.",
    complete: "Kamu telah mengambil waktu untuk dirimu. Kamu bisa melanjutkan ke asesmen atau membaca panduan Calmify.",
  }[page];

  return (
    <div className="mx-auto max-w-2xl rounded-[28px] border border-line bg-white p-8 text-center shadow-[0_10px_40px_#33442208] sm:p-10">
      <Flower className="mx-auto mb-5 h-24 w-24" />
      <p className="text-sm leading-7 text-ink-muted">{copy}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <LinkButton to="/asesmen">Mulai asesmen</LinkButton>
        <Link to="/panduan" className="inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-ink transition hover:bg-sage-light">
          Baca panduan
        </Link>
      </div>
    </div>
  );
}

export function SupportPage({ page }: { page: SupportPageKind }) {
  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-12 sm:px-6 sm:py-16">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="mx-auto max-w-6xl">
        <SupportHeader page={page} />
        {page === "guide" && <GuideContent />}
        {page === "recommendations" && <RecommendationsContent />}
        {page === "contacts" && <ContactsContent />}
        {page === "privacy" && <PrivacyContent />}
        {(page === "report" || page === "diagnosis" || page === "complete") && (
          <EmptySupportContent page={page} />
        )}
        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-6 text-ink-muted">
          CALMIFY merupakan alat skrining awal dan edukasi kesehatan mental, bukan pengganti diagnosis profesional.
        </p>
      </div>
    </section>
  );
}
