// components/Footer.jsx — navbar/hero wale gehre red theme par footer
import { Link } from "react-router-dom";
import { ArrowUp, Banknote } from "lucide-react";
import { NAV_BG, DEEP_RED } from "../utils/theme";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { to: "/", label: "Home" },
      { to: "/collection", label: "Collection" },
      { to: "/cart", label: "Cart" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { to: "/login", label: "Login" },
      { to: "/register", label: "Register" },
    ],
  },
];

function Footer() {
  return (
    <footer className="w-full text-white" style={{ background: NAV_BG }}>
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          {/* Brand */}
          <div>
            <Link to="/" className="text-2xl font-black tracking-tight">
              SPELLEXP
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/75">
              Pasand karein, cash on delivery ke saath seedha aap ke darwaze par.
            </p>
            <p
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold"
              style={{ color: DEEP_RED }}
            >
              <Banknote className="h-4 w-4" /> Cash on delivery
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/60">{col.title}</h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="text-sm font-semibold text-white/90 hover:text-white hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Bara naam */}
        <p
          aria-hidden
          className="mt-12 select-none text-center text-[17vw] font-black leading-none tracking-tighter text-white/10 xl:text-[220px]"
        >
          SPELLEXP
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6 text-sm text-white/70">
          <p>© {new Date().getFullYear()} SPELLEXP. All rights reserved.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 font-semibold text-white"
          >
            Back to top <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;