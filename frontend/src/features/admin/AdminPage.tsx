import { Link } from "react-router-dom";
import { Icon } from "../../components/Visuals";

export function AdminPage() {
  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9E7FF_0%,transparent_65%)] px-5 py-14 sm:px-6 sm:py-20">
      <div className="calmify-grid pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="mx-auto max-w-2xl rounded-[28px] border border-line bg-white p-7 text-center shadow-[0_10px_40px_#33442208] sm:p-10">
        <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-light text-sage">
          <Icon name="shield" className="h-7 w-7" />
        </span>
        <p className="mb-3 text-xs tracking-[0.18em] text-sage">AREA ADMINISTRASI</p>
        <h1 className="font-display text-3xl sm:text-4xl">Panel admin belum tersedia.</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-ink-muted">
          Pengelolaan data Calmify dilakukan melalui perubahan yang ditinjau di repositori. Panel administrasi belum diaktifkan.
        </p>
        <div className="mt-7">
          <Link to="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-sage transition hover:bg-sage-light">
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </section>
  );
}
