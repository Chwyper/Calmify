import { NavLink, Outlet } from "react-router-dom";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? "bg-sage-light text-sage" : "text-ink-mid hover:text-sage"
  }`;

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="font-serif text-xl font-semibold text-sage">
            Calmify
          </NavLink>
          <nav className="flex gap-1" aria-label="Navigasi utama">
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/asesmen" className={navClass}>
              Asesmen
            </NavLink>
            <NavLink to="/chat" className={navClass}>
              Chatbot
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-line py-4 text-center text-xs text-ink-muted">
        Hasil Calmify adalah screening awal, bukan diagnosis medis. Konsultasikan dengan psikolog atau
        psikiater.
      </footer>
    </div>
  );
}
