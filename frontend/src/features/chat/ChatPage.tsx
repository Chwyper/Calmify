import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flower, Icon } from "../../components/Visuals";
import { ChatRequest, ChatResponse, ChatState, getJson } from "../../lib/api";

const quickChats = [
  "Akhir-akhir ini saya sering merasa cemas.",
  "Saya merasa kehilangan motivasi.",
  "Saya sulit tidur dan sering berpikir berlebihan.",
  "Saya merasa kesepian.",
];

type ConnectionStatus = "checking" | "connected" | "disconnected";

type ChatMessage = {
  role: "assistant" | "user";
  content: string;
  hasil?: ChatResponse["hasil"];
  krisis?: ChatResponse["krisis"];
};

const emptyChatState: ChatState = {
  gejala: {},
  menunggu: null,
  sudah_ditanya: [],
  jumlah_verifikasi: 0,
};

async function sendChatMessage(pesan: string, state: ChatState): Promise<ChatResponse> {
  const body: ChatRequest = { pesan, state, pakai_llm: false };
  return getJson<ChatResponse>("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : "Kesalahan yang tidak diketahui";
}

export function ChatPage() {
  const [draft, setDraft] = useState("");
  const [showIdeas, setShowIdeas] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatState, setChatState] = useState<ChatState>(emptyChatState);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("checking");
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    let active = true;

    async function connect() {
      try {
        const response = await sendChatMessage("", emptyChatState);
        if (!active) return;
        setChatState(response.state);
        setMessages([
          {
            role: "assistant",
            content: response.balasan,
            hasil: response.hasil,
            krisis: response.krisis,
          },
        ]);
        setConnectionStatus("connected");
      } catch (cause) {
        if (!active) return;
        setConnectionStatus("disconnected");
        setError(`Tidak dapat terhubung ke layanan chat: ${describeError(cause)}.`);
      } finally {
        if (active) setIsPending(false);
      }
    }

    void connect();
    return () => {
      active = false;
    };
  }, []);

  const submitMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const pesan = draft.trim();
    if (!pesan || isPending) return;

    setError("");
    setNotice("");
    setDraft("");
    setMessages((current) => [...current, { role: "user", content: pesan }]);
    setIsPending(true);

    try {
      const response = await sendChatMessage(pesan, chatState);
      setChatState(response.state);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.balasan,
          hasil: response.hasil,
          krisis: response.krisis,
        },
      ]);
      setConnectionStatus("connected");
    } catch (cause) {
      setMessages((current) => current.slice(0, -1));
      setDraft(pesan);
      setError(`Pesan belum berhasil diproses: ${describeError(cause)}. Coba kirim kembali.`);
      setConnectionStatus(cause instanceof TypeError ? "disconnected" : "connected");
    } finally {
      setIsPending(false);
    }
  };

  const resetConversation = async () => {
    if (isPending) return;
    setError("");
    setNotice("");
    setIsPending(true);

    try {
      const state = await getJson<ChatState>("/api/chat/reset", { method: "POST" });
      setChatState(state);
      setMessages([]);
      setDraft("");
      setConnectionStatus("connected");
      setNotice("Percakapan berhasil direset.");
    } catch (cause) {
      setError(`Percakapan belum berhasil direset: ${describeError(cause)}.`);
      setConnectionStatus(cause instanceof TypeError ? "disconnected" : "connected");
    } finally {
      setIsPending(false);
    }
  };

  const reconnect = async () => {
    if (isPending) return;
    setError("");
    setConnectionStatus("checking");
    setIsPending(true);

    try {
      const response = await sendChatMessage("", chatState);
      setChatState(response.state);
      setMessages((current) =>
        current.length
          ? [
              ...current,
              {
                role: "assistant",
                content: response.balasan,
                hasil: response.hasil,
                krisis: response.krisis,
              },
            ]
          : [
              {
                role: "assistant",
                content: response.balasan,
                hasil: response.hasil,
                krisis: response.krisis,
              },
            ],
      );
      setConnectionStatus("connected");
    } catch (cause) {
      setConnectionStatus("disconnected");
      setError(`Tidak dapat terhubung ke layanan chat: ${describeError(cause)}.`);
    } finally {
      setIsPending(false);
    }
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
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-muted">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      connectionStatus === "connected"
                        ? "bg-sage"
                        : connectionStatus === "checking"
                          ? "animate-pulse bg-amber-500"
                          : "bg-cat-red"
                    }`}
                  />
                  {connectionStatus === "checking"
                    ? "Menghubungkan layanan chat…"
                    : connectionStatus === "connected"
                      ? "Terhubung"
                      : "Tidak terhubung"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void resetConversation()}
              disabled={isPending}
              className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border border-line bg-white px-4 text-xs font-medium text-ink transition hover:bg-sage-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset
            </button>
          </header>

          <div className="p-4 sm:p-5">
            <div className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`}>
                  <div
                    className={`w-fit max-w-[90%] whitespace-pre-wrap rounded-2xl p-4 text-xs leading-6 ${
                      message.role === "user"
                        ? "ml-auto rounded-br-sm bg-sage text-white"
                        : "rounded-bl-sm bg-mint text-ink-muted"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.krisis && (
                    <div
                      role="alert"
                      className="mt-3 rounded-xl border border-cat-red/30 bg-cat-red-bg p-4 text-xs leading-5 text-cat-red"
                    >
                      <p className="font-semibold">Respons kondisi darurat CALMIFY</p>
                      <p className="mt-1">
                        Sistem mengembalikan kontak bantuan berikut. Jika membutuhkan pertolongan segera,
                        hubungi layanan ini atau kunjungi IGD terdekat.
                      </p>
                      <ul className="mt-3 space-y-2">
                        {message.krisis.kontak.map((contact) => (
                          <li key={`${contact.siapa}-${contact.alasan}`}>
                            <span className="font-semibold">{contact.siapa}</span>
                            <span className="block">{contact.alasan}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {!!message.hasil?.length && (
                    <div className="mt-3 space-y-2">
                      {message.hasil.map((result) => (
                        <article
                          key={result.kode}
                          className="rounded-xl border border-line bg-white p-4 text-xs text-ink"
                        >
                          <p className="font-semibold">{result.nama}</p>
                          <p className="mt-1 text-ink-muted">
                            Keyakinan {result.keyakinan}% · Tingkat {result.status}
                          </p>
                          <Link
                            to={`/asesmen/diagnosa/${encodeURIComponent(result.kode)}`}
                            className="mt-2 inline-flex font-medium text-sage underline-offset-2 hover:underline"
                          >
                            Lihat informasi
                          </Link>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {connectionStatus === "checking" && messages.length === 0 && (
                <div role="status" className="rounded-2xl rounded-bl-sm bg-mint p-4 text-xs leading-6 text-ink-muted">
                  Menghubungkan ke layanan chat CALMIFY…
                </div>
              )}
              {connectionStatus === "connected" && messages.length === 0 && !isPending && (
                <div className="rounded-2xl rounded-bl-sm bg-mint p-4 text-xs leading-6 text-ink-muted">
                  Percakapan telah direset. Tulis cerita untuk memulai kembali.
                </div>
              )}
              {isPending && connectionStatus === "connected" && (
                <div role="status" className="w-fit rounded-2xl rounded-bl-sm bg-mint px-4 py-3 text-xs text-ink-muted">
                  CALMIFY sedang menunggu balasan layanan…
                </div>
              )}
              {error && (
                <div role="alert" className="rounded-xl border border-cat-red/30 bg-cat-red-bg p-3 text-xs leading-5 text-cat-red">
                  <p>{error}</p>
                  {connectionStatus === "disconnected" && !isPending && (
                    <button
                      type="button"
                      onClick={() => void reconnect()}
                      className="mt-2 font-semibold underline underline-offset-2"
                    >
                      Coba hubungkan lagi
                    </button>
                  )}
                </div>
              )}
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
                        setError("");
                      }}
                      disabled={isPending}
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

            <form className="mt-4" onSubmit={(event) => void submitMessage(event)}>
              <label htmlFor="chat-draft" className="mb-2 block text-[10px] text-ink-muted">
                Cerita Anda
              </label>
              <div className="flex gap-2 rounded-xl border border-line bg-white p-1.5">
                <input
                  id="chat-draft"
                  value={draft}
                  maxLength={1000}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setNotice("");
                    setError("");
                  }}
                  disabled={isPending}
                  placeholder="Ketik cerita atau perasaan Anda di sini…"
                  className="min-h-9 min-w-0 flex-1 rounded-lg bg-transparent px-2 text-xs text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-sage"
                />
                <button
                  type="submit"
                  aria-label="Kirim pesan"
                  disabled={isPending || !draft.trim()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage text-white transition hover:bg-sage-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
