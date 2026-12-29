import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Icon } from "../../components/Visuals";
import type { HasilAsesmen, Kategori, Pertanyaan } from "../../lib/api";
import { getJson } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { useAssessmentFlow } from "./AssessmentFlow";

const categoryAccent: Record<string, string> = {
  amber: "bg-cat-amber-bg text-cat-amber",
  rose: "bg-cat-rose-bg text-cat-rose",
  purple: "bg-cat-purple-bg text-cat-purple",
  blue: "bg-cat-blue-bg text-cat-blue",
  orange: "bg-cat-orange-bg text-cat-orange",
  red: "bg-cat-red-bg text-cat-red",
};

const answerOptions = [
  { value: 0, label: "Tidak sesuai" },
  { value: 0.4, label: "Sedikit sesuai" },
  { value: 0.6, label: "Cukup sesuai" },
  { value: 0.8, label: "Sesuai" },
  { value: 1, label: "Sangat sesuai" },
];

function Intro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <p className="mb-4 text-xs tracking-[0.18em] text-sage">{eyebrow}</p>
      <h1 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
      <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-ink-muted sm:text-base">{description}</p>
    </div>
  );
}

function FetchMessage({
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

export function CategoriesPage() {
  const categories = useFetch<Kategori[]>("/api/categories");

  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-12 sm:px-6 sm:py-16">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="mx-auto max-w-6xl">
        <Intro
          eyebrow="ASESMEN MANUAL"
          title="Area yang ingin kamu pahami."
          description="Pilih kategori yang paling relevan dengan pengalamanmu. Pertanyaan dan jumlahnya diambil dari data Calmify."
        />
        {categories.status !== "ok" ? (
          <FetchMessage
            status={categories.status}
            message={categories.status === "error" ? categories.message : undefined}
          />
        ) : categories.data.length === 0 ? (
          <div className="rounded-[28px] border border-line bg-white p-8 text-center text-sm text-ink-muted">
            Belum ada kategori asesmen yang tersedia.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.data.map((category, index) => (
              <article
                key={category.id}
                className="animate-calmify-fade-up flex flex-col rounded-[26px] border border-line bg-white p-6 shadow-[0_6px_22px_#34473404] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <div className="mb-6 flex items-start justify-between gap-3">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${categoryAccent[category.warna] ?? "bg-sage-light text-sage"}`}>
                    <Icon name="heart" className="h-6 w-6" />
                  </span>
                  <span className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] text-ink-muted">
                    {category.jumlah_pertanyaan} pertanyaan
                  </span>
                </div>
                <h2 className="font-display text-2xl leading-tight">{category.label}</h2>
                <p className="mt-3 flex-1 text-sm leading-6 text-ink-muted">{category.deskripsi}</p>
                <Link
                  to={`/asesmen/kategori/${encodeURIComponent(category.id)}`}
                  className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sage-light px-5 py-3 text-sm font-semibold text-sage transition hover:bg-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
                >
                  Lihat detail kategori
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        )}
        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-6 text-ink-muted">
          Hasil asesmen adalah skrining awal kesehatan mental dan bukan diagnosis medis.
        </p>
      </div>
    </section>
  );
}

export function CategoryDetailPage() {
  const { categoryId = "" } = useParams();
  const categories = useFetch<Kategori[]>("/api/categories");
  const questions = useFetch<Pertanyaan[]>(
    `/api/categories/${encodeURIComponent(categoryId)}/questions`,
  );
  const { clearAssessment } = useAssessmentFlow();
  const category =
    categories.status === "ok"
      ? categories.data.find((item) => item.id === categoryId)
      : undefined;

  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-12 sm:px-6 sm:py-16">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="mx-auto max-w-5xl">
        <Link
          to="/asesmen/kategori"
          className="mb-8 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/80 px-4 text-sm font-medium text-sage transition hover:bg-sage-light"
        >
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          Kembali ke kategori
        </Link>
        {categories.status === "loading" || questions.status === "loading" ? (
          <FetchMessage status="loading" />
        ) : categories.status === "error" ? (
          <FetchMessage status="error" message={categories.message} />
        ) : questions.status === "error" ? (
          <FetchMessage status="error" message={questions.message} />
        ) : !category ? (
          <div className="rounded-[28px] border border-line bg-white p-8 text-center">
            <h1 className="font-display text-3xl">Kategori tidak ditemukan</h1>
            <p className="mt-3 text-sm text-ink-muted">Pilih kategori yang tersedia dari layanan Calmify.</p>
          </div>
        ) : (
          <article className="mx-auto max-w-3xl rounded-[28px] border border-line bg-white p-6 shadow-[0_10px_40px_#34473408] sm:p-10 md:p-12">
            <span className={`inline-flex rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider ${categoryAccent[category.warna] ?? "bg-sage-light text-sage"}`}>
              Kategori asesmen
            </span>
            <h1 className="mt-7 font-display text-4xl leading-tight tracking-tight sm:mt-9 sm:text-5xl">
              {category.label}
            </h1>
            <p className="mt-5 text-sm leading-7 text-ink-muted sm:text-base">{category.deskripsi}</p>

            <div className="my-8 flex flex-wrap gap-3">
              <span className="rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink-muted">
                <Icon name="book" className="mr-2 inline h-4 w-4 text-sage" />
                <strong className="text-ink">{questions.data.length}</strong> pertanyaan
              </span>
            </div>

            <div className="mb-8 rounded-2xl bg-sage-light/70 p-5">
              <h2 className="text-sm font-semibold text-ink">Tentang asesmen ini</h2>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                Pertanyaan berikut berasal dari data Calmify untuk kategori ini. Jawabanmu diproses untuk menghasilkan skrining awal.
              </p>
              {questions.data.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-line pt-4">
                  {questions.data.slice(0, 3).map((question) => (
                    <li key={question.kode} className="flex gap-2 text-sm leading-6 text-ink-muted">
                      <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-sage" />
                      {question.nama}
                    </li>
                  ))}
                  {questions.data.length > 3 && (
                    <li className="text-xs text-ink-muted">dan {questions.data.length - 3} pertanyaan lainnya</li>
                  )}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              {questions.data.length > 0 ? (
                <Link
                  to={`/asesmen/kuesioner/${encodeURIComponent(category.id)}`}
                  onClick={() => clearAssessment(category.id)}
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sage px-7 py-3 text-sm font-semibold text-white transition hover:bg-sage-mid"
                >
                  Mulai asesmen
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              ) : (
                <p className="rounded-xl bg-cat-red-bg p-4 text-sm text-cat-red">
                  Pertanyaan belum tersedia untuk kategori ini.
                </p>
              )}
              <Link
                to="/asesmen/kategori"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-ink transition hover:bg-sage-light"
              >
                Pilih kategori lain
              </Link>
            </div>
            <p className="mt-8 text-xs leading-6 text-ink-muted">
              Skrining awal ini bukan diagnosis medis dan tidak menggantikan konsultasi profesional.
            </p>
          </article>
        )}
      </div>
    </section>
  );
}

export function QuestionnairePage() {
  const { categoryId = "" } = useParams();
  const navigate = useNavigate();
  const questions = useFetch<Pertanyaan[]>(
    `/api/categories/${encodeURIComponent(categoryId)}/questions`,
  );
  const { answers, setAnswer, setResult } = useAssessmentFlow();
  const [current, setCurrent] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const currentQuestion = questions.status === "ok" ? questions.data[current] : undefined;
  const selected = currentQuestion ? answers[categoryId]?.[currentQuestion.kode] : undefined;
  const progress =
    questions.status === "ok" && questions.data.length > 0
      ? ((current + 1) / questions.data.length) * 100
      : 0;
  const allAnswered =
    questions.status === "ok" &&
    questions.data.length > 0 &&
    questions.data.every((question) => answers[categoryId]?.[question.kode] !== undefined);

  const goNext = () => {
    if (selected === undefined || questions.status !== "ok") return;
    setCurrent((index) => index + 1);
  };

  const finishAssessment = async () => {
    if (!allAnswered || questions.status !== "ok" || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await getJson<HasilAsesmen>("/api/assessment/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jawaban: answers[categoryId],
          kategori: categoryId,
        }),
      });
      setResult(categoryId, result);
      navigate(`/asesmen/hasil/${encodeURIComponent(categoryId)}`);
    } catch (cause) {
      setSubmitError(
        cause instanceof Error
          ? cause.message
          : "Hasil asesmen tidak dapat dihitung. Silakan coba kembali.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative isolate flex min-h-[75vh] items-center overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_20%,#E9E7FF_0%,transparent_48%),radial-gradient(ellipse_at_88%_25%,#DDF3EF_0%,transparent_43%)]" />
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to={`/asesmen/kategori/${encodeURIComponent(categoryId)}`}
          className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/80 px-4 text-sm font-medium text-sage transition hover:bg-sage-light"
        >
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          Kembali ke kategori
        </Link>
        <div className="mb-7 text-center sm:mb-9">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-sage">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-accent" />
            ASESMEN CALMIFY
          </p>
          <h1 className="font-display text-3xl leading-tight tracking-[-0.6px] sm:text-4xl">
            Satu pertanyaan, satu langkah.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-ink-muted sm:text-base">
            Ambil waktu yang kamu butuhkan. Pilih jawaban yang paling sesuai dengan pengalamanmu.
          </p>
        </div>

        {questions.status !== "ok" ? (
          <FetchMessage
            status={questions.status}
            message={questions.status === "error" ? questions.message : undefined}
          />
        ) : questions.data.length === 0 ? (
          <div className="rounded-[28px] border border-line bg-white p-8 text-center">
            <h2 className="font-display text-2xl">Pertanyaan belum tersedia</h2>
            <p className="mt-3 text-sm text-ink-muted">Kategori ini belum memiliki pertanyaan untuk asesmen.</p>
          </div>
        ) : (
          <>
            <div className="mb-5 rounded-2xl border border-line bg-white/85 px-5 py-4 shadow-[0_6px_22px_#34473404]">
              <div className="mb-3 flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-ink-muted">
                  <span className="h-2 w-2 rounded-full bg-mint-accent" />
                  Pertanyaan
                </span>
                <span className="rounded-full bg-sage-light px-3 py-1.5 text-xs font-semibold tabular-nums text-sage">
                  {current + 1} / {questions.data.length}
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-lavender"
                role="progressbar"
                aria-label="Progress asesmen"
                aria-valuemin={1}
                aria-valuemax={questions.data.length}
                aria-valuenow={current + 1}
              >
                <div className="h-full rounded-full bg-sage transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <section className="rounded-[28px] border border-line bg-white/95 p-5 shadow-[0_10px_40px_#33442208] sm:p-8 md:p-10">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-light text-xs font-semibold text-sage">
                  {current + 1}
                </span>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-muted">
                  PERTANYAAN {current + 1} DARI {questions.data.length}
                </p>
              </div>
              <h2 className="mb-7 font-display text-2xl leading-[1.35] sm:mb-8 sm:text-3xl">
                {currentQuestion?.nama}
              </h2>
              <div className="space-y-3" role="group" aria-label="Pilihan jawaban">
                {answerOptions.map((option) => {
                  const active = selected === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => currentQuestion && setAnswer(categoryId, currentQuestion.kode, option.value)}
                      aria-pressed={active}
                      className={`flex min-h-16 w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 ${
                        active
                          ? "border-sage bg-lavender shadow-[0_4px_18px_#2638B81A]"
                          : "border-line bg-white hover:border-periwinkle hover:bg-sage-light"
                      }`}
                    >
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${active ? "border-sage bg-sage" : "border-line bg-white"}`}>
                        {active && <span className="h-2 w-2 rounded-full bg-white" />}
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-semibold text-ink sm:text-base">{option.label}</span>
                      <span className="rounded-lg bg-white/80 px-2.5 py-1 text-xs font-medium tabular-nums text-sage">
                        {option.value.toFixed(1).replace(".", ",")}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-5 text-xs leading-5 text-ink-muted">
                Skala jawaban mengikuti nilai yang digunakan sistem Calmify.
              </p>
              {submitError && (
                <p role="alert" className="mt-4 rounded-xl border border-cat-red/20 bg-cat-red-bg p-4 text-sm text-cat-red">
                  Hasil tidak dapat diproses: {submitError}
                </p>
              )}
              <div className="mt-7 flex flex-col gap-3 border-t border-line pt-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
                <button
                  type="button"
                  onClick={() => setCurrent((index) => Math.max(0, index - 1))}
                  disabled={current === 0}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-medium text-ink transition hover:bg-sage-light disabled:opacity-40"
                >
                  <Icon name="arrow" className="h-4 w-4 rotate-180" />
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={current === questions.data.length - 1 ? finishAssessment : goNext}
                  disabled={
                    selected === undefined ||
                    (current === questions.data.length - 1 && !allAnswered) ||
                    submitting
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-semibold text-white transition hover:bg-sage-mid disabled:opacity-40"
                >
                  {submitting
                    ? "Menghitung hasil…"
                    : current === questions.data.length - 1
                      ? "Lihat hasil skrining"
                      : "Selanjutnya"}
                  {!submitting && <Icon name="arrow" className="h-4 w-4" />}
                </button>
              </div>
            </section>
            <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-6 text-ink-muted">
              CALMIFY menyediakan skrining awal, bukan diagnosis medis. Jika kamu membutuhkan bantuan segera, hubungi layanan darurat setempat atau kunjungi IGD terdekat.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
