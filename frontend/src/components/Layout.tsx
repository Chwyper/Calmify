import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Icon } from "./Visuals";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-10 items-center rounded-lg px-3 text-sm transition ${
    isActive
      ? "border border-white/75 text-white"
      : "text-white/85 hover:bg-white/10 hover:text-white"
  }`;

const footerGroups = [
  {
    title: "Jelajahi",
    links: [
      ["Beranda", "/"],
      ["Tentang CALMIFY", "/#tentang"],
      ["Panduan", "/panduan"],
    ],
  },
  {
    title: "Asesmen",
    links: [
      ["Pilih metode", "/asesmen"],
      ["Asesmen manual", "/asesmen/kategori"],
      ["CALMIFY AI", "/chat"],
    ],
  },
  {
    title: "Informasi",
    links: [
      ["Rekomendasi", "/rekomendasi"],
      ["Bantuan profesional", "/kontak"],
      ["Privasi & keamanan", "/privasi"],
    ],
  },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    if (location.hash) {
      document
        .getElementById(decodeURIComponent(location.hash.slice(1)))
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location.pathname, location.hash]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-paper font-sans text-ink">
      <header className="sticky top-0 z-50 bg-sage shadow-[0_4px_18px_rgba(38,56,184,0.12)]">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-5 px-5 sm:px-6">
          <Link to="/" aria-label="CALMIFY — Beranda" className="flex min-h-11 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white">
              <Icon name="leaf" />
            </span>
            <span className="font-display text-2xl font-semibold tracking-[-1px] text-white sm:text-3xl">
              CALMIFY<span className="text-white/70">.</span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-2 md:flex">
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <Link to="/#tentang" className={navClass({ isActive: false })}>
              Tentang CALMIFY
            </Link>
            <NavLink to="/panduan" className={navClass}>
              Panduan
            </NavLink>
            <NavLink to="/asesmen" className={navClass}>
              Asesmen
            </NavLink>
            <NavLink to="/chat" className={navClass}>
              Chatbot
            </NavLink>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Tutup navigasi" : "Buka navigasi"}
            aria-expanded={menuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
        {menuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="space-y-1 border-t border-white/20 px-5 pb-5 pt-2 md:hidden"
          >
            <NavLink to="/" end onClick={closeMenu} className={navClass}>
              Beranda
            </NavLink>
            <Link to="/#tentang" onClick={closeMenu} className={navClass({ isActive: false })}>
              Tentang CALMIFY
            </Link>
            <NavLink to="/panduan" onClick={closeMenu} className={navClass}>
              Panduan
            </NavLink>
            <NavLink to="/asesmen" onClick={closeMenu} className={navClass}>
              Asesmen
            </NavLink>
            <NavLink to="/chat" onClick={closeMenu} className={navClass}>
              Chatbot
            </NavLink>
            <Link
              to="/asesmen"
              onClick={closeMenu}
              className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-medium text-sage transition hover:bg-lavender"
            >
              Mulai asesmen
            </Link>
          </nav>
        )}
      </header>

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>

      <footer className="bg-sage-light px-5 pb-6 pt-12 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 pb-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <Link to="/" className="inline-flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lavender text-sage">
                  <Icon name="leaf" className="h-4 w-4" />
                </span>
                CALMIFY<span className="text-sage">.</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-7 text-ink-muted">
                Mengenal diri, merawat rasa. Ruang untuk memahami kesehatan mental dengan langkahmu sendiri.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs text-sage">
                <Icon name="heart" className="h-4 w-4" />
                Dibuat dengan empati, untukmu.
              </span>
            </div>
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h2 className="mb-2 text-sm font-semibold text-ink">{group.title}</h2>
                <ul>
                  {group.links.map(([label, to]) => (
                    <li key={label}>
                      <Link
                        to={to}
                        className="flex min-h-10 items-center text-sm text-ink-muted transition hover:text-sage"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col justify-between gap-2 border-t border-line pt-5 text-xs leading-5 text-ink-muted sm:flex-row">
            <p>© {new Date().getFullYear()} CALMIFY. Setiap perasaan memiliki cerita.</p>
            <p>Skrining awal & edukasi. Bukan pengganti diagnosis profesional.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
