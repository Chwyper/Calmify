import { useState } from "react";
import { Link } from "react-router-dom";
import { Flower, Icon } from "../../components/Visuals";

const quickChats = [
  "Akhir-akhir ini saya sering merasa cemas.",
  "Saya merasa kehilangan motivasi.",
  "Saya sulit tidur dan sering berpikir berlebihan.",
  "Saya merasa kesepian.",
];

export function ChatPage() {
  const [draft, setDraft] = useState("");
  const [showIdeas, setShowIdeas] = useState(true);
  const [notice, setNotice] = useState("");

  const resetDraft = () => {
    setDraft("");
    setNotice("Draf percakapan telah direset.");
  };

  const keepDraftLocal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("Pesan tidak dikirim. Layanan chatbot belum tersedia.");
  };

  return (
    <section className="relative isolate min-h-[72vh] overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#DDF3EF_0%,transparent_52%),radial-gradient(ellipse_at_bottom_right,#E9E7FF_0%,transparent_48%)] px-4 py-8 sm:px-6 sm:py-10">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-32 -z-10 mx-auto h-96 max-w-5xl rounded-full bg-white/40 blur-3xl" />
      <Flower className="pointer-events-none absolute left-[calc(50%-470px)] top-44 h-24 w-24 -rotate-12 lg:h-32 lg:w-32" />
      <Flower
        teal
        className="pointer-events-none absolute right-[calc(50%-470px)] top-[390px] h-28 w-28 rotate-12 lg:h-36 lg:w-36"
      />

      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="mb-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-white/80 px-4 text-xs font-medium text-ink-muted shadow-sm transition hover:bg-white hover:text-sage"
        >
          <Icon name="arrow" className="h-3.5 w-3.5 rotate-180" />
          Kembali ke beranda
        </Link>

        <div className="mb-7 text-center">
          <p className="mb-3 text-[10px] tracking-[0.2em] text-sage sm:text-xs">
            SELANGKAH LEBIH DEKAT DENGAN DIRI
          </p>
          <h1 className="font-display text-3xl leading-tight sm:text-4xl">
            Asisten AI <em>CALMIFY</em>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-ink-muted sm:text-sm">
            Ruang yang tenang untuk pikiran dan perasaanmu.
          </p>
        </div>

        <section className="mx-auto max-w-[650px] overflow-hidden rounded-[24px] border border-line bg-white/95 shadow-[0_10px_40px_#33442210] backdrop-blur-sm sm:rounded-[28px]">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-sage">
                <Icon name="spark" className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-ink">CALMIFY AI</h2>
                <p className="mt-0.5 text-[10px] text-ink-muted">Layanan belum terhubung</p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetDraft}
              className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border border-line bg-white px-4 text-xs font-medium text-ink transition hover:bg-sage-light"
            >
              Reset
            </button>
          </header>

          <div className="p-4 sm:p-5">
            <div className="rounded-2xl rounded-bl-sm bg-mint p-4 text-xs leading-6 text-ink-muted">
              Halo, selamat datang di ruang CALMIFY. Layanan AI belum terhubung pada versi ini. Jangan bagikan informasi pribadi atau sensitif. Hubungkan layanan chatbot asli untuk memulai percakapan.
            </div>

            <div className="ml-auto mt-3 w-full max-w-[300px] overflow-hidden rounded-xl border border-line bg-white">
              <button
                type="button"
                onClick={() => setShowIdeas((visible) => !visible)}
                aria-expanded={showIdeas}
                aria-controls="quick-chat-options"
                className="flex min-h-11 w-full items-center justify-between bg-paper px-4 text-left"
              >
                <span className="text-xs font-semibold italic text-ink">Quick chat</span>
                <span aria-hidden="true" className="text-base text-ink-muted">
                  {showIdeas ? "⌃" : "⌄"}
                </span>
              </button>
              {showIdeas && (
                <div id="quick-chat-options" className="divide-y divide-line">
                  {quickChats.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setDraft(suggestion);
                        setNotice("");
                      }}
                      className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-[11px] leading-5 text-ink-muted transition hover:bg-sage-light"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper text-ink-muted">
                        <Icon name="chat" className="h-3 w-3" />
                      </span>
                      <span>{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form className="mt-4" onSubmit={keepDraftLocal}>
              <label htmlFor="chat-draft" className="mb-2 block text-[10px] text-ink-muted">
                Draf cerita Anda — tidak dikirim atau disimpan
              </label>
              <div className="flex gap-2 rounded-xl border border-line bg-white p-1.5">
                <input
                  id="chat-draft"
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setNotice("");
                  }}
                  placeholder="Ketik cerita atau perasaan Anda di sini…"
                  className="min-h-9 min-w-0 flex-1 rounded-lg bg-transparent px-2 text-xs text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-sage"
                />
                <button
                  type="submit"
                  aria-label="Kirim draf"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage text-white transition hover:bg-sage-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2"
                >
                  <Icon name="arrow" className="h-4 w-4" />
                </button>
              </div>
              <p role="status" aria-live="polite" className="mt-2 min-h-4 text-[10px] text-ink-muted">
                {notice}
              </p>
            </form>
          </div>
        </section>

        <p className="mx-auto mt-5 max-w-xl text-center text-[10px] leading-5 text-ink-muted sm:text-xs">
          CALMIFY merupakan alat skrining awal dan edukasi, bukan pengganti diagnosis profesional. Jika merasa tidak aman atau membutuhkan pertolongan segera, hubungi layanan darurat setempat atau kunjungi IGD terdekat.
        </p>

      </div>
    </section>
  );
}
