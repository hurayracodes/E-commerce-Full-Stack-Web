import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import Logo from "./components/ui/Logo";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "motion/react";
import {
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  PlusCircle,
  ClipboardList,
  TicketPercent,
  Settings,
  LifeBuoy,
  LogOut,
  ArrowUpRight,
  Sparkles,
  LogIn,
  UserPlus,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { ShopContext } from "../context/ShopContext";
import { NAV_BG, DEEP_RED } from "../utils/theme";

/* ------------------------------------------------------------------ */
/*  Colors: INK (white) = white cheezen                                */
/*          LIME (gehra red) = white par text/accent                   */
/* ------------------------------------------------------------------ */
const LIME = DEEP_RED; // white cheezon par text/accent
const INK = "#ffffff"; // white

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/collection", label: "Collection" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const MENU_ITEMS = [
  { label: "Create Product", to: "/create-product", icon: PlusCircle },
  { label: "Admin Dashboard", to: "/admin/orders", icon: ClipboardList },
  { label: "Coupons", to: "/admin/coupons", icon: TicketPercent },
  { label: "Account settings", to: "#", icon: Settings },
  { label: "Support", to: "#", icon: LifeBuoy },
  { label: "Sign out", to: "#", icon: LogOut },
];

// const TICKER = [
//   "Free shipping on orders over $50",
//   "New drops every Friday",
//   "Easy 30-day returns",
//   "Msee — shop smart",
// ];

/* Text that "rolls" up on hover */
function RollText({ children }) {
  return (
    <span className="relative inline-block overflow-hidden align-middle leading-tight">
      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute left-0 top-0 block translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);
  const { cartCount, clearCart } = useContext(ShopContext);

  // Options menu: admin ko Create Product, logged-in ko Sign out, guest ko Login/Register
  const menuItems = user
    ? [
        ...(user.role === "admin"
          ? [MENU_ITEMS[0], MENU_ITEMS[1], MENU_ITEMS[2]]
          : []),
        MENU_ITEMS[3],
        MENU_ITEMS[4],
        { label: "Sign out", to: "/", icon: LogOut, action: "logout" },
      ]
    : [
        { label: "Login", to: "/login", icon: LogIn },
        { label: "Register", to: "/register", icon: UserPlus },
      ];

  const handleMenuItem = (item) => {
    setMenuOpen(false);
    setMobileOpen(false);
    if (item.action === "logout") {
      clearCart();
      logout();
    }
  };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  // Home par upar navbar transparent hai (hero ka bg nazar aata hai), scroll par red
  const solid = location.pathname !== "/" || scrolled;

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // close things on route change
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // outside click + escape
  useEffect(() => {
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* ---------- Ticker strip: abhi band hai. Dobara chalane ke liye neeche wala comment hata dein ----------
      <div
        className="overflow-hidden text-[11px] font-semibold uppercase tracking-[0.18em]"
        style={{ background: LIME, color: INK }}
      >
        <motion.div
          className="flex w-max gap-12 whitespace-nowrap py-1.5"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, ease: "linear", repeat: Infinity }}
        >
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-12">
              {t}
              <Sparkles className="h-3 w-3" />
            </span>
          ))}
        </motion.div>
      </div>
      */}

      {/* ---------- Main bar ---------- */}
      <motion.nav
        className="relative rounded-none px-4 sm:px-6 lg:px-10"
        style={{
          background: solid ? NAV_BG : "transparent",
          color: "#fff",
          boxShadow: scrolled ? "0 14px 30px -12px rgba(16,20,10,.45)" : "none",
        }}
      >
        {/* items-stretch + fixed height: beech wala black block upar se neeche tak poora bharta hai */}
        <motion.div
          animate={{ height: scrolled ? 58 : 70 }}
          transition={{ duration: 0.25 }}
          className="mx-auto flex max-w-7xl items-stretch justify-between gap-4"
        >
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center self-center"
            aria-label="WEWAVY home"
          >
            <Logo className="h-5 w-auto sm:h-6" />
          </Link>

          {/* Desktop links */}
          <ul
            className="hidden items-center gap-1 rounded-none px-3 md:flex"
            // style={{ background: "#000" }}
          >
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.to === "/"}
                  className="block px-4 py-2 text-sm font-bold text-white"
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Right actions */}
          <div className="flex items-center gap-2 self-center">
            {/* Options dropdown */}
            <div ref={menuRef} className="relative hidden md:block">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                className="group flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold"
                style={{ background: "rgba(255,255,255,0.14)" }}
              >
                <RollText>
                  {user ? user.name.split(" ")[0] : "Options"}
                </RollText>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-[calc(100%+12px)] w-60 origin-top-right rounded-2xl p-2 shadow-2xl"
                    style={{
                      background: INK,
                      color: LIME,
                      border: "1px solid rgba(0,0,0,.08)",
                    }}
                  >
                    {menuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => handleMenuItem(item)}
                          className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:text-white"
                          style={{ ["--hov"]: LIME }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = LIME)
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                          }
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4" />
                            {item.label}
                          </span>
                          <ArrowUpRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Admins go directly to every customer's orders; shoppers keep their cart. */}
            <Link
              to={user?.role === "admin" ? "/admin/orders" : "/cart"}
              aria-label={user?.role === "admin" ? "Orders" : "Cart"}
            >
              <motion.span
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                className="relative flex h-10 items-center gap-2 rounded-full pl-3.5 pr-4 text-sm font-bold"
                style={{ background: INK, color: LIME }}
              >
                {user?.role === "admin" ? (
                  <ClipboardList className="h-[18px] w-[18px]" />
                ) : (
                  <ShoppingBag className="h-[18px] w-[18px]" />
                )}
                <span className="hidden sm:inline">
                  {user?.role === "admin" ? "Orders" : "Cart"}
                </span>
                <AnimatePresence>
                  {user?.role !== "admin" && cartCount > 0 && (
                    <motion.span
                      key={cartCount}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-black"
                      style={{ background: LIME, color: INK }}
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
            </Link>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-l-2xl md:hidden"
              style={{ background: "rgba(237,118,25,0" }}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </motion.div>
      </motion.nav>

      {/* ---------- Mobile full-screen menu ---------- */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: "circle(0% at 90% 4%)" }}
            animate={{ clipPath: "circle(150% at 90% 4%)" }}
            exit={{ clipPath: "circle(0% at 90% 4%)" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 top-0 z-[-1] flex flex-col px-6 pb-8 pt-28 md:hidden"
            style={{ background: "#5c0800", color: "#fff" }}
          >
            <ul className="flex flex-1 flex-col gap-1">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.to}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.07 }}
                >
                  <NavLink
                    to={l.to}
                    end={l.to === "/"}
                    className="flex items-end justify-between border-b py-3 text-5xl font-black tracking-tight"
                    style={{ borderColor: "rgba(255,255,255,.25)" }}
                  >
                    {l.label}
                    <ArrowUpRight className="mb-2 h-7 w-7" />
                  </NavLink>
                </motion.li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => handleMenuItem(item)}
                    className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold"
                    style={{ background: INK, color: LIME }}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navigation;
