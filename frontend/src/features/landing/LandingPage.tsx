import { useState } from "react";
import { Link } from "react-router-dom";
import type { Health } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { Flower, Icon, LinkButton } from "../../components/Visuals";

const features = [
  {
    title: "Kenali apa yang kamu rasakan.",
    description:
      "Pahami kondisi emosional melalui pertanyaan terstruktur dan sistem pakar.",
    icon: "book" as const,
    href: "/asesmen/kategori",
    label: "Asesmen kesehatan mental",
    art: "assessment",
  },
  {
    title: "Cerita tanpa takut dihakimi.",
    description:
      "Jelajahi ruang percakapan CALMIFY dan lihat ketersediaan layanan chatbot.",
    icon: "chat" as const,
    href: "/chat",
    label: "Chatbot CALMIFY",
    art: "chat",
  },
  {
    title: "Langkah kecil, makna besar.",
    description:
      "Temukan informasi edukatif dan pilihan dukungan profesional yang bisa dijelajahi.",
    icon: "leaf" as const,
    href: "/rekomendasi",
    label: "Informasi dan dukungan",
    art: "support",
  },
];

const steps = [
  ["Pilih metode asesmen", "Manual atau percakapan AI, pilih cara yang terasa nyaman."],
  ["Ceritakan kondisimu", "Jawab pertanyaan yang disediakan dengan ritmemu sendiri."],
  ["Pahami hasil skrining", "Lihat hasil yang dihitung dari jawaban yang kamu berikan."],
  ["Temukan langkah berikutnya", "Jelajahi informasi dan dukungan yang mungkin kamu perlukan."],
];

const supportItems = [
  [
    "Mulai dari ruang yang aman.",
    "Kamu tidak perlu menyiapkan kata-kata yang sempurna. Beri dirimu waktu dan mulai ketika siap.",
  ],
  [
    "Pahami kondisi diri.",
    "Gunakan pertanyaan asesmen sebagai kesempatan untuk merefleksikan pengalamanmu.",
  ],
  [
    "Kenali pola perasaan.",
    "Ambil jeda untuk memperhatikan perubahan emosi, pikiran, dan pengalaman sehari-hari.",
  ],
  [
    "Temukan langkah selanjutnya.",
    "Informasi CALMIFY bersifat edukatif dan tidak menggantikan dukungan profesional.",
  ],
];

function HeroCards() {
  return (
    <div className="relative mx-auto mt-12 h-[280px] w-full max-w-[730px] sm:mt-16 sm:h-[315px]">
      <Flower className="absolute -top-8 left-[7%] h-28 w-28 -rotate-12 sm:left-[13%] sm:h-40 sm:w-40" />
      <span className="absolute right-[8%] top-2 text-sage">
        <Icon name="spark" className="h-9 w-9" />
      </span>
      <div className="absolute left-[2%] top-12 flex h-[205px] w-[37%] -rotate-12 flex-col items-center justify-center rounded-3xl border-[3px] border-white bg-paper px-3 text-center shadow-[0_15px_40px_#34473412] sm:left-[8%] sm:h-[220px] sm:w-[31%] sm:px-4">
        <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-sage-light text-ink-muted">
          <Icon name="heart" />
        </span>
        <p className="font-display text-base leading-snug sm:text-xl">
          Apa yang sedang saya rasakan?
        </p>
        <span className="mt-4 text-[10px] text-ink-muted sm:text-xs">Setiap perasaan berarti.</span>
      </div>
      <div className="absolute right-[2%] top-12 flex h-[205px] w-[37%] rotate-12 flex-col items-center justify-center rounded-3xl border-[3px] border-white bg-paper px-3 text-center shadow-[0_15px_40px_#34473412] sm:right-[8%] sm:h-[220px] sm:w-[31%] sm:px-4">
        <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-mint text-sage">
          <Icon name="leaf" />
        </span>
        <p className="font-display text-base leading-snug sm:text-xl">Bagaimana memahami emosi saya?</p>
        <span className="mt-4 text-[10px] text-ink-muted sm:text-xs">Pelan-pelan, tidak apa-apa.</span>
      </div>
      <div className="absolute left-1/2 top-0 z-10 flex h-[235px] w-[42%] -translate-x-1/2 flex-col items-center justify-center rounded-3xl border-[3px] border-white bg-sage-light px-3 text-center shadow-[0_15px_40px_#34473416] sm:h-[260px] sm:w-[33%] sm:px-5">
        <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-sage">
          <Icon name="chat" />
        </span>
        <p className="font-display text-lg leading-snug sm:text-[25px]">
          Kamu tidak harus melalui semuanya sendirian.
        </p>
        <span className="mt-4 flex items-center gap-2 text-[10px] text-ink-muted sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-mint-accent" />
          Temukan ruang untuk dirimu.
        </span>
      </div>
      <span className="absolute bottom-5 right-[11%] flex h-11 w-11 rotate-12 items-center justify-center rounded-2xl border-4 border-white bg-mint text-sage shadow-lg">
        <Icon name="heart" />
      </span>
    </div>
  );
}

function FeatureArt({ art }: { art: string }) {
  return (
    <div
      className={`relative mb-7 flex h-44 items-center justify-center overflow-hidden rounded-2xl ${
        art === "chat" ? "bg-mint" : "bg-sage-light"
      }`}
    >
      <div className="absolute -right-7 -top-12 h-44 w-44 rounded-full border-[22px] border-white/70" />
      {art === "assessment" ? (
        <div className="w-32 rotate-[-9deg] rounded-xl border-[5px] border-periwinkle bg-white p-4 shadow-lg">
          <div className="mx-auto -mt-7 mb-4 h-5 w-12 rounded-md bg-sage" />
          {[1, 2, 3].map((item) => (
            <div key={item} className="mb-3 flex items-center gap-2">
              <span className="rounded bg-sage-light p-0.5 text-sage">
                <Icon name="check" className="h-3 w-3" />
              </span>
              <span className="h-1.5 w-12 rounded bg-line" />
            </div>
          ))}
        </div>
      ) : art === "chat" ? (
        <div className="relative w-48 -rotate-3">
          <div className="rounded-2xl rounded-bl-none bg-white p-3 text-sm shadow-sm">
            Ruang untuk bercerita
            <span className="absolute -left-4 -top-6 flex h-9 w-9 items-center justify-center rounded-full bg-sage text-white">
              <Icon name="spark" />
            </span>
          </div>
          <div className="ml-10 mt-3 rounded-2xl rounded-br-none bg-mint px-4 py-3 text-sm">
            Dengan ritmemu sendiri
          </div>
        </div>
      ) : (
        <>
          <Flower className="h-32 w-32 -rotate-12" />
          <span className="absolute right-8 top-6 text-sage">
            <Icon name="spark" className="h-7 w-7" />
          </span>
          <div className="absolute bottom-4 left-4 rotate-[-7deg] rounded-full border border-white bg-white/90 px-4 py-2 text-xs shadow-sm">
            Satu langkah lebih baik <span className="ml-2 text-sage">↗</span>
          </div>
        </>
      )}
    </div>
  );
}

export function LandingPage() {
  const [open, setOpen] = useState(0);
  const health = useFetch<Health>("/api/health");

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_12%_65%,#E9E7FF_0%,transparent_49%),radial-gradient(ellipse_at_90%_68%,#DDF3EF_0%,transparent_45%)] px-5 pb-12 pt-12 sm:pt-16">
        <div className="calmify-grid pointer-events-none absolute inset-0 -z-10" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-2 text-xs tracking-wide text-sage">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-accent" />
            RUANG UNTUK MEMAHAMI DIRI
          </p>
          <h1 className="font-display text-[42px] leading-[1.12] tracking-[-1.8px] sm:text-[60px] lg:text-[76px]">
            Kenali Dirimu.
            <br />
            Rawat <span className="italic text-sage">Kesehatan Mentalmu.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[560px] text-sm leading-7 text-ink-muted sm:text-base">
            Ruang untuk memahami kondisi emosional, mengenali pola perasaan, dan menemukan langkah kecil menuju kesejahteraan mental.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LinkButton to="/asesmen">Mulai asesmen</LinkButton>
            <LinkButton to="/#tentang" secondary>
              Pelajari CALMIFY
            </LinkButton>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-ink-muted sm:gap-4">
            <span className="flex items-center gap-1.5">
              <Icon name="shield" className="h-3.5 w-3.5" />
              Tanpa akun
            </span>
            <span className="h-1 w-1 rounded-full bg-mint-accent" />
            <span>Sesuai ritmemu sendiri</span>
          </div>
        </div>
        <HeroCards />
        <p className="pt-4 text-center text-[10px] tracking-wide text-ink-muted sm:text-xs">
          SEDIKIT JEDA. LEBIH DEKAT DENGAN DIRI SENDIRI.
        </p>
      </section>

      <section id="tentang" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-16 pt-16 text-center sm:px-6 sm:pb-20 sm:pt-20">
        <p className="mb-4 text-xs tracking-[0.18em] text-sage">HALO, KAMI CALMIFY</p>
        <h2 className="font-display text-3xl leading-tight tracking-[-1px] sm:text-[43px]">
          Perjalanan memahami diri
          <br />
          dimulai <span className="italic text-sage">dari sini.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-ink-muted">
          Setiap perasaan memiliki cerita. CALMIFY membantu mengenali kondisi emosional dan memahami langkah yang dapat dilakukan untuk menjaga kesehatan mental.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 border-y border-line py-5 sm:gap-x-10">
          {["Ruang yang suportif", "Pendekatan terstruktur", "Berorientasi pada dirimu"].map((item) => (
            <span key={item} className="flex items-center gap-2 text-sm text-ink-muted">
              <Icon name="check" className="h-4 w-4 text-sage" />
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-6 sm:pb-24">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-xs tracking-[0.18em] text-sage">BERSAMA CALMIFY</p>
            <h2 className="font-display text-3xl leading-tight sm:text-[42px]">
              Cara sederhana untuk
              <br />
              merasa lebih <span className="italic text-sage">terhubung.</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-ink-muted">
            Apa yang bisa kamu lakukan bersama CALMIFY? Mulai dari hal yang paling kamu butuhkan.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.href}
              className="group flex h-full flex-col rounded-[26px] border border-line bg-white p-5 shadow-[0_6px_22px_#34473404] transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
            >
              <FeatureArt art={feature.art} />
              <p className="mb-3 text-xs font-medium tracking-wide text-sage">{feature.label}</p>
              <h3 className="font-display text-[27px] leading-tight">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-ink-muted">{feature.description}</p>
              <span className="mt-auto flex w-full items-center justify-between rounded-full border border-line bg-sage-light px-5 py-3 mt-6 text-sm font-medium text-sage transition group-hover:border-sage">
                Jelajahi lebih lanjut
                <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="panduan" className="scroll-mt-24 bg-[linear-gradient(to_bottom,#FCFCFF_0%,#F0EEFF_22%,#DDF3EF_50%,#F0EEFF_78%,#FCFCFF_100%)] px-5 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="mb-4 text-xs tracking-[0.18em] text-sage">TAK PERLU TERBURU-BURU</p>
            <h2 className="font-display text-3xl sm:text-[42px]">
              Langkah kecil. Pemahaman yang <em>berarti.</em>
            </h2>
            <p className="mt-4 text-sm text-ink-muted">
              Bagaimana CALMIFY membantu? Sesederhana empat langkah ini.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 md:mt-14 md:grid-cols-4">
            {steps.map(([title, description], index) => (
              <div key={title} className="relative text-center">
                <span className="relative z-10 mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white bg-sage-light font-display text-xl">
                  0{index + 1}
                </span>
                {index < 3 && (
                  <div className="absolute left-[63%] top-6 hidden w-[75%] border-t-2 border-dashed border-mint-accent md:block" />
                )}
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="mx-auto mt-2 max-w-[210px] text-sm leading-6 text-ink-muted">{description}</p>
              </div>
            ))}
          </div>
          <div className="mt-9 text-center">
            <LinkButton to="/panduan" secondary>
              Lihat panduan lengkap
            </LinkButton>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-16 sm:px-6 sm:pt-24 md:grid-cols-2 md:gap-12">
        <div>
          <p className="mb-4 text-xs tracking-[0.18em] text-sage">DI SINI, UNTUKMU</p>
          <h2 className="font-display text-4xl leading-tight sm:text-[45px]">
            Ruang untuk bertumbuh.
            <br />
            <em className="text-sage">Dengan caramu.</em>
          </h2>
          <p className="mb-7 mt-5 text-sm leading-7 text-ink-muted">
            Kamu tidak harus memahami semuanya hari ini. Kami menemanimu, satu langkah dalam satu waktu.
          </p>
          {supportItems.map(([title, description], index) => (
            <div key={title} className="border-b border-line">
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen(open === index ? -1 : index)}
                  aria-expanded={open === index}
                  aria-controls={`support-${index}`}
                  className="flex min-h-16 w-full items-center justify-between gap-5 py-4 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
                >
                  <span>
                    <span className="mr-4 text-xs text-sage">0{index + 1}</span>
                    {title}
                  </span>
                  <span className="text-xl text-sage">{open === index ? "−" : "+"}</span>
                </button>
              </h3>
              <div id={`support-${index}`} hidden={open !== index}>
                <p className="pb-5 pl-9 text-sm leading-7 text-ink-muted">{description}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="relative flex min-h-[440px] items-center justify-center overflow-hidden rounded-[36px] bg-mint sm:min-h-[470px]">
          <div className="absolute h-80 w-80 rounded-full border-[45px] border-mint" />
          <div className="relative w-[225px] rotate-[7deg] rounded-[36px] border-[7px] border-white bg-paper p-4 shadow-[0_25px_45px_#3d5b3a20]">
            <div className="mx-auto mb-6 h-4 w-20 rounded-full bg-line" />
            <div className="flex items-center gap-1 text-sm font-semibold">
              <Icon name="leaf" className="h-4 w-4 text-sage" />
              CALMIFY.
            </div>
            <p className="mt-6 text-xs text-ink-muted">Waktunya menyapa diri.</p>
            <h3 className="mt-2 font-display text-2xl">
              Apa kabarmu
              <br />
              <em>hari ini?</em>
            </h3>
            <Flower className="mx-auto my-5 h-28 w-28" />
            <div className="rounded-2xl bg-white p-3 text-center text-xs leading-5 text-ink-muted">
              Semua perasaanmu valid.
              <br />
              Mari pahami bersama.
            </div>
            <Link
              to="/asesmen"
              className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-sage text-xs font-medium text-white"
            >
              Mulai perjalananmu →
            </Link>
            <div className="mx-auto mt-5 h-1 w-16 rounded bg-line" />
          </div>
          <div className="absolute bottom-8 left-3 -rotate-6 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-lg sm:bottom-14 sm:left-5">
            <span className="flex items-center gap-2 text-xs text-ink-muted">
              <Icon name="shield" className="h-4 w-4" />
              Ruang refleksi untuk dirimu
            </span>
          </div>
          <span className="absolute right-7 top-8 text-sage sm:top-12">
            <Icon name="spark" className="h-9 w-9" />
          </span>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-6 sm:pb-20">
        <div className="grid grid-cols-2 gap-5 border-y border-line py-8 sm:grid-cols-4 sm:gap-6">
          {[
            ["heart", "Mudah digunakan"],
            ["shield", "Privasi pengguna"],
            ["book", "Pendekatan terstruktur"],
            ["leaf", "Informasi edukatif"],
          ].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-3">
              <span className="rounded-full bg-sage-light p-3 text-sage">
                <Icon name={icon as "heart" | "shield" | "book" | "leaf"} />
              </span>
              <span className="text-sm">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(to_bottom,#FCFCFF_0%,#F0EEFF_22%,#DDF3EF_50%,#F0EEFF_78%,#FCFCFF_100%)] px-5 py-16 text-center sm:px-6 sm:py-20">
        <Flower className="absolute -left-12 top-12 hidden h-56 w-56 rotate-12 lg:block" />
        <Flower teal className="absolute -right-10 bottom-0 hidden h-48 w-48 -rotate-12 lg:block" />
        <p className="mb-5 text-xs tracking-[0.18em] text-sage">SATU LANGKAH UNTUK DIRIMU</p>
        <h2 className="font-display text-4xl sm:text-5xl">
          Mulai perjalanan
          <br />
          <em className="text-sage">memahami dirimu.</em>
        </h2>
        <p className="mt-5 text-sm text-ink-muted">
          Luangkan waktu sejenak untuk mengenali apa yang sedang kamu rasakan.
        </p>
        <div className="mt-8">
          <LinkButton to="/asesmen">Mulai sekarang</LinkButton>
        </div>
        <p className="mx-auto mt-7 max-w-lg text-xs leading-5 text-ink-muted">
          CALMIFY merupakan alat skrining awal dan edukasi kesehatan mental, bukan pengganti diagnosis profesional.
        </p>
        <p className="mx-auto mt-5 text-xs text-ink-muted" role="status" aria-live="polite">
          {health.status === "loading" && "Menghubungi server…"}
          {health.status === "error" && `Layanan data belum terhubung (${health.message}).`}
          {health.status === "ok" &&
            `Layanan terhubung: ${health.data.diagnosa} informasi kondisi dan ${health.data.gejala} gejala tersedia.`}
        </p>
      </section>
    </>
  );
}
