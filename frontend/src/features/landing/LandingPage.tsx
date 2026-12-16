import { Link } from "react-router-dom";
import type { Health } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";

export function LandingPage() {
  const health = useFetch<Health>("/api/health");

  return (
    <section className="py-8 text-center">
      <h1 className="text-4xl font-semibold text-ink">Kenali kondisi mentalmu sejak dini</h1>
      <p className="mx-auto mt-4 max-w-xl text-ink-mid">
        Calmify adalah sistem pakar untuk screening awal kesehatan mental berbasis Certainty Factor.
        Ini bukan pengganti diagnosis profesional.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/asesmen" className="rounded-md bg-sage px-5 py-2.5 font-medium text-white hover:bg-sage-mid">
          Mulai asesmen
        </Link>
        <Link to="/chat" className="rounded-md border border-line bg-surface px-5 py-2.5 font-medium text-sage hover:bg-sage-light">
          Ngobrol dengan chatbot
        </Link>
      </div>

      <p className="mt-10 text-xs text-ink-muted" role="status">
        {health.status === "loading" && "Menghubungi server…"}
        {health.status === "error" && `Server belum berjalan (${health.message}). Jalankan backend: lihat README.`}
        {health.status === "ok" &&
          `Server terhubung: ${health.data.diagnosa} diagnosa, ${health.data.gejala} gejala.`}
      </p>
    </section>
  );
}
