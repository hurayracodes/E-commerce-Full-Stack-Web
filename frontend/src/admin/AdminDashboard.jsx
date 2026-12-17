// pages/AdminDashboard.jsx — white page par red panel, andar ek hi black div (stats + graphs), flat design (no glass).
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence, animate, useMotionValue } from "motion/react";
import {
  ClipboardList,
  Clock,
  CalendarDays,
  Wallet,
  PlusCircle,
  ChevronDown,
  RefreshCw,
  Bell,
  Inbox,
  TrendingUp,
  PieChart,
  Sun,
  CloudSun,
  Sunset,
  Moon,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import {
  BASE_URL,
  ORDER_STATUSES,
  STATUS_STYLES,
  formatDate,
  imgSrc,
  money,
  errMsg,
} from "../utils/Helpers";

const POLL_MS = 5000;
const RED = "#8a0d00";

// status ke rang
const TONES = {
  pending: "#d97706",
  processing: "#2563eb",
  confirmed: "#2563eb",
  shipped: "#7c3aed",
  delivered: "#16a34a",
  cancelled: "#dc2626",
};
const TONES_BRIGHT = {
  pending: "#fbbf24",
  processing: "#60a5fa",
  confirmed: "#60a5fa",
  shipped: "#c084fc",
  delivered: "#4ade80",
  cancelled: "#fca5a5",
};
const FALLBACK_TONES = ["#d97706", "#2563eb", "#7c3aed", "#16a34a", "#dc2626", "#ea580c"];
const FALLBACK_BRIGHT = ["#fbbf24", "#60a5fa", "#c084fc", "#4ade80", "#fca5a5", "#fb923c"];
// bright=true: black div ke andar (donut); warna white bg par gehre rang
const toneOf = (s, i = 0, bright = false) =>
  bright ? TONES_BRIGHT[s] || FALLBACK_BRIGHT[i % 6] : TONES[s] || FALLBACK_TONES[i % 6];

const INK = "#10140a";

// white page par simple flat card (glass nahi)
const FLAT = {
  background: "#ffffff",
  boxShadow: "0 1px 2px rgba(16,20,10,.06), 0 10px 24px -14px rgba(16,20,10,.25)",
};

// flat button / tab (inactive)
const FLAT_BTN = {
  background: "#f3f4f6",
  color: INK,
};

// upar ka bara red background
const RED_PANEL = {
  background: "linear-gradient(135deg, #c81c0a 0%, #7d0a00 50%, #340400 100%)",
  boxShadow: "0 28px 50px -22px rgba(110,9,0,.7)",
};

// red panel ke andar ek hi black div
const BLACK_BOX = {
  background: "#0a0a0a",
};

// red panel par chhote chips / buttons (flat)
const CHIP_ON_RED = {
  background: "rgba(255,255,255,.18)",
};

const CSS = `
@keyframes shiny { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
.shiny-text-light {
  background: linear-gradient(110deg, #ffffff 35%, #ffc2b8 50%, #ffffff 65%);
  background-size: 200% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: shiny 4s linear infinite;
}
.admin-scroll::-webkit-scrollbar { height: 0 }
`;

/* ---------------- CountUp ---------------- */
function CountUp({ value, format = (n) => Math.round(n).toLocaleString() }) {
  const mv = useMotionValue(0);
  const [txt, setTxt] = useState(typeof value === "number" ? format(0) : "—");
  useEffect(() => {
    if (typeof value !== "number") return;
    const unsub = mv.on("change", (v) => setTxt(format(v)));
    const controls = animate(mv, value, { duration: 1.2, ease: "easeOut" });
    return () => {
      controls.stop();
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{typeof value === "number" ? txt : "—"}</>;
}

/* ---------------- Stat (card nahi, black div ka hissa) ---------------- */
function Stat({ icon: Icon, label, value, format, accent, i }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.1 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
      className="p-2"
    >
      <div className="flex items-start justify-between">
        <span
          className="grid h-10 w-10 place-items-center rounded-2xl"
          style={{ background: `${accent}26`, color: accent }}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
      </div>
      <p className="mt-4 text-3xl font-black tracking-tight text-white">
        <CountUp value={value} format={format} />
      </p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">{label}</p>
    </motion.div>
  );
}

/* ---------------- SVG graphics ---------------- */
function Donut({ counts, total }) {
  const entries = Object.entries(counts || {}).filter(([, n]) => n > 0);
  const R = 52;
  const C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="14" />
          {entries.map(([s, n], i) => {
            const len = (n / (total || 1)) * C;
            const off = acc;
            acc += len;
            return (
              <motion.circle
                key={s}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={toneOf(s, i, true)}
                strokeWidth="14"
                strokeLinecap="butt"
                strokeDashoffset={-off}
                initial={{ strokeDasharray: `0 ${C}` }}
                animate={{ strokeDasharray: `${Math.max(len - 2, 0)} ${C}` }}
                transition={{ duration: 1, delay: 0.3 + i * 0.12, ease: "easeOut" }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-3xl font-black text-white">
              <CountUp value={typeof total === "number" ? total : undefined} />
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">orders</p>
          </div>
        </div>
      </div>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-1">
        {entries.map(([s, n], i) => (
          <li key={s} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: toneOf(s, i, true) }} />
            <span className="capitalize text-white/80">{s}</span>
            <span className="ml-auto font-black text-white">{n}</span>
          </li>
        ))}
        {entries.length === 0 && <li className="text-white/60">Abhi koi data nahi</li>}
      </ul>
    </div>
  );
}

function WeekBars({ orders }) {
  const days = useMemo(() => {
    const out = [];
    for (let k = 6; k >= 0; k--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - k);
      out.push({ key: d.toDateString(), label: d.toLocaleDateString("en", { weekday: "short" }), n: 0, sum: 0 });
    }
    orders.forEach((o) => {
      const slot = out.find((x) => x.key === new Date(o.createdAt).toDateString());
      if (slot) {
        slot.n += 1;
        if (o.status !== "cancelled") slot.sum += Number(o.total) || 0;
      }
    });
    return out;
  }, [orders]);
  const max = Math.max(1, ...days.map((d) => d.n));
  return (
    <div className="flex h-40 items-end gap-2 sm:gap-3">
      {days.map((d, i) => (
        <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${d.n} orders • ${money(d.sum)}`}>
          <span className="text-[11px] font-black text-white">{d.n}</span>
          <motion.div
            className="w-full rounded-t-xl"
            style={{
              originY: 1,
              height: `${Math.max((d.n / max) * 100, 4)}%`,
              background: "linear-gradient(180deg, #ffd2c9 0%, #ff4a30 55%, #a80d00 100%)",
            }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.7, delay: 0.35 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ filter: "brightness(1.25)" }}
          />
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Greeting (time ke hisaab se + admin ka naam) ---------------- */
function getGreeting(d) {
  const h = d.getHours();
  if (h < 5) return { text: "Good night", Icon: Moon };
  if (h < 12) return { text: "Good morning", Icon: Sun };
  if (h < 17) return { text: "Good afternoon", Icon: CloudSun };
  if (h < 21) return { text: "Good evening", Icon: Sunset };
  return { text: "Good night", Icon: Moon };
}

function GreetingTitle({ name }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const { text, Icon } = getGreeting(now);
  const words = [...text.split(" "), null]; // null = naam wali jagah
  const date = now.toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white/90" style={CHIP_ON_RED}>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Live
        </div>
        <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white/90" style={CHIP_ON_RED}>
          <motion.span
            key={text}
            initial={{ rotate: -90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="flex"
            style={{ color: "#fff" }}
          >
            <Icon className="h-3.5 w-3.5" />
          </motion.span>
          {date}
        </div>
      </div>
      <h1 key={text} className="text-3xl font-black tracking-tight text-white sm:text-5xl" aria-label={`${text}, ${name}`}>
        {words.map((w, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 22, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.55, delay: 0.1 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
            className={`inline-block ${w === null ? "shiny-text-light" : ""}`}
            style={{ marginRight: w === null ? 0 : "0.28em" }}
          >
            {w === null ? name : w + (i === words.length - 2 ? "," : "")}
          </motion.span>
        ))}
      </h1>
    </>
  );
}

/* ---------------- Dashboard ---------------- */
function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const adminName = (user?.name || "").trim().split(" ")[0] || "Admin";
  const [allOrders, setAllOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newCount, setNewCount] = useState(0); // naye aaye orders ka banner
  const [highlight, setHighlight] = useState(new Set());
  const [busyId, setBusyId] = useState("");

  const knownIds = useRef(null); // pehli load ke baad jitne orders pata the

  // Hamesha SAARE orders laate hain (graph + naye order ki pehchan ke liye); filter neeche screen par lagta hai.
  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([
        axios.get(`${BASE_URL}/api/orders`),
        axios.get(`${BASE_URL}/api/orders/stats`),
      ]);

      const ids = new Set(o.data.map((x) => x._id));
      if (knownIds.current) {
        const fresh = o.data.filter((x) => !knownIds.current.has(x._id)).map((x) => x._id);
        if (fresh.length) {
          setNewCount((n) => n + fresh.length);
          setHighlight((h) => new Set([...h, ...fresh]));
        }
      }
      knownIds.current = ids;

      setAllOrders(o.data);
      setStats(s.data);
      setError("");
    } catch (err) {
      setError(errMsg(err, "Orders load nahi ho sake."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(() => {
      if (!document.hidden) load();
    }, POLL_MS);
    const refreshWhenVisible = () => {
      if (!document.hidden) load();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);
    return () => {
      clearInterval(poll);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [load]);

  const changeStatus = async (id, status) => {
    try {
      setBusyId(id);
      const { data } = await axios.patch(`${BASE_URL}/api/orders/${id}/status`, { status });
      setAllOrders((prev) => prev.map((o) => (o._id === id ? data : o)));
      const s = await axios.get(`${BASE_URL}/api/orders/stats`);
      setStats(s.data);
    } catch (err) {
      alert(errMsg(err, "Status badal nahi saka."));
    } finally {
      setBusyId("");
    }
  };

  const clearNew = () => {
    setNewCount(0);
    setHighlight(new Set());
  };

  const orders = filter === "all" ? allOrders : allOrders.filter((o) => o.status === filter);
  const tabs = ["all", ...ORDER_STATUSES];

  return (
    <main className="relative min-h-screen overflow-hidden bg-white px-4 py-8 text-neutral-900 sm:px-6 lg:px-10">
      <style>{CSS}</style>

      <div className="relative mx-auto max-w-6xl">
        {/* ek hi red background: andar ek hi black div (stats + graphs) */}
        <div className="relative overflow-hidden rounded-[2rem] p-3 text-white sm:p-5" style={RED_PANEL}>
          {/* header */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative flex flex-wrap items-center justify-between gap-3 px-1 pb-4 pt-1 sm:px-2"
          >
            <div>
              <GreetingTitle name={adminName} />
              <p className="mt-2 text-sm text-white/75">
                Admin Dashboard • Naye orders har 5 seconds mein automatically dikhte hain — browser refresh ki zaroorat nahi.
              </p>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={load}
                className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white"
                style={CHIP_ON_RED}
              >
                <RefreshCw className="h-4 w-4" /> Refresh
              </motion.button>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/create-product"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold"
                  style={{ color: RED }}
                >
                  <PlusCircle className="h-4 w-4" /> Create product
                </Link>
              </motion.div>
            </div>
          </motion.header>

          {/* naye orders ka banner */}
          <AnimatePresence>
            {newCount > 0 && (
              <motion.button
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                onClick={clearNew}
                className="relative mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold"
                style={{ color: RED }}
              >
                <motion.span animate={{ rotate: [0, -18, 18, -12, 12, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6 }}>
                  <Bell className="h-4 w-4" />
                </motion.span>
                {newCount} naya order aaya hai — click karke dismiss karein
              </motion.button>
            )}
          </AnimatePresence>

          {/* ek hi black div: stats + graphs, koi border nahi, text white */}
          <div className="relative rounded-3xl p-4 text-white sm:p-6" style={BLACK_BOX}>
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat i={0} icon={ClipboardList} label="Total orders" value={stats?.total} accent="#C5F24E" />
              <Stat i={1} icon={Clock} label="Pending" value={stats?.counts?.pending} accent="#fbbf24" />
              <Stat i={2} icon={CalendarDays} label="Aaj ke orders" value={stats?.today} accent="#60a5fa" />
              <Stat
                i={3}
                icon={Wallet}
                label="Revenue (delivered)"
                value={stats?.revenue}
                format={(n) => money(Math.round(n))}
                accent="#4ade80"
              />
            </section>

            {/* graphics */}
            <section className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
              <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.45 }} className="p-2">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70">
                  <TrendingUp className="h-4 w-4" /> Pichhle 7 din ke orders
                </h2>
                <WeekBars orders={allOrders} />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.55 }} className="p-2">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70">
                  <PieChart className="h-4 w-4" /> Status ka hissa
                </h2>
                <Donut counts={stats?.counts} total={stats?.total} />
              </motion.div>
            </section>
          </div>
        </div>

        {/* filter tabs */}
        <nav className="admin-scroll mt-8 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const active = filter === t;
            const count = t === "all" ? stats?.total : stats?.counts?.[t];
            return (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className="relative shrink-0 rounded-full px-4 py-2 text-sm font-bold capitalize"
                style={active ? { color: "#fff" } : FLAT_BTN}
              >
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ background: RED }}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative">
                  {t}
                  {count !== undefined && <span className="ml-1.5 opacity-70">{count}</span>}
                </span>
              </button>
            );
          })}
        </nav>

        {/* orders */}
        <section className="mt-4 space-y-3">
          {loading && <p className="py-16 text-center text-sm text-neutral-500">Loading orders…</p>}
          {!loading && error && <p className="py-16 text-center text-sm text-red-500">{error}</p>}

          {!loading && !error && orders.length === 0 && (
            <div className="grid place-items-center gap-3 py-16 text-center text-neutral-500">
              <Inbox className="h-12 w-12 text-neutral-300" />
              <p className="font-bold">Is filter mein koi order nahi</p>
            </div>
          )}

          {orders.map((o, idx) => {
            const st = STATUS_STYLES?.[o.status] || STATUS_STYLES?.pending || {};
            const tone = toneOf(o.status);
            const open = openId === o._id;
            const isNew = highlight.has(o._id);
            const locked = o.status === "cancelled"; // cancelled ka status nahi badalta
            return (
              <motion.article
                key={o._id}
                layout="position"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(idx, 8) * 0.04 }}
              >
                <div
                  className="overflow-hidden rounded-3xl"
                  style={isNew ? { ...FLAT, boxShadow: `0 0 0 1.5px ${RED}, 0 0 30px rgba(138,13,0,.25)` } : FLAT}
                >
                  {/* row */}
                  <button
                    onClick={() => setOpenId(open ? "" : o._id)}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-3 p-4 text-left sm:grid-cols-[1.2fr_1fr_auto_auto_auto]"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-extrabold">
                        #{o._id.slice(-6).toUpperCase()}
                        {isNew && (
                          <span className="rounded-full px-2 py-0.5 text-[10px] font-black text-white" style={{ background: RED }}>
                            NEW
                          </span>
                        )}
                      </p>
                      <p className="line-clamp-1 text-xs text-neutral-500">
                        {o.user?.name || "Deleted user"} • {formatDate(o.createdAt)}
                      </p>
                    </div>
                    <p className="hidden text-sm text-neutral-600 sm:block">
                      {o.items.reduce((s, i) => s + i.qty, 0)} items • {o.shipping.city}
                    </p>
                    <p className="hidden font-black sm:block">{money(o.total)}</p>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold capitalize"
                      style={{ background: `${tone}26`, color: tone }}
                    >
                      {st.label || o.status}
                    </span>
                    <ChevronDown className={`hidden h-5 w-5 transition-transform sm:block ${open ? "rotate-180" : ""}`} />
                  </button>

                  {/* details */}
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-5 border-t border-neutral-200 p-4 md:grid-cols-2">
                          {/* items */}
                          <div>
                            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-500">Items</h3>
                            <ul className="space-y-2">
                              {o.items.map((it, i) => (
                                <li key={i} className="flex items-center gap-3">
                                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-black/10">
                                    {it.img && <img src={imgSrc(it.img)} alt="" className="h-full w-full object-cover" />}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="line-clamp-1 text-sm font-bold">{it.title}</p>
                                    <p className="text-xs text-neutral-500">
                                      {money(it.price)} × {it.qty}
                                      {it.size && ` • Size ${it.size}`}
                                    </p>
                                  </div>
                                  <p className="text-sm font-black">{money(it.price * it.qty)}</p>
                                </li>
                              ))}
                            </ul>
                            <dl className="mt-3 space-y-1 border-t border-neutral-200 pt-3 text-sm">
                              <div className="flex justify-between">
                                <dt className="text-neutral-500">Subtotal</dt>
                                <dd className="font-bold">{money(o.subtotal)}</dd>
                              </div>
                              <div className="flex justify-between">
                                <dt className="text-neutral-500">Shipping</dt>
                                <dd className="font-bold">{o.shippingFee ? money(o.shippingFee) : "Free"}</dd>
                              </div>
                              <div className="flex justify-between text-base">
                                <dt className="font-extrabold">Total (COD)</dt>
                                <dd className="font-black">{money(o.total)}</dd>
                              </div>
                            </dl>
                          </div>

                          {/* customer + status */}
                          <div>
                            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-500">Customer & delivery</h3>
                            <div className="rounded-2xl bg-neutral-50 p-3 text-sm ring-1 ring-black/5">
                              <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Account</p>
                              <p className="font-bold">{o.user?.name || "Deleted user"}</p>
                              {o.user?.email && <p className="text-neutral-600">{o.user.email}</p>}
                              <p className="mb-2 mt-3 border-t border-neutral-200 pt-2 text-xs font-bold uppercase tracking-wide text-neutral-500">
                                Delivery
                              </p>
                              <p className="font-bold">{o.shipping.fullName}</p>
                              <p>{o.shipping.phone}</p>
                              <p className="text-neutral-600">
                                {o.shipping.address}, {o.shipping.city}
                              </p>
                              {o.shipping.notes && <p className="mt-2 text-xs italic text-neutral-600">“{o.shipping.notes}”</p>}
                            </div>

                            <h3 className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Status badlein</h3>
                            <div className="flex flex-wrap gap-2">
                              {ORDER_STATUSES.map((s) => {
                                const current = o.status === s;
                                return (
                                  <motion.button
                                    key={s}
                                    whileHover={locked || current ? undefined : { scale: 1.07 }}
                                    whileTap={locked || current ? undefined : { scale: 0.94 }}
                                    disabled={locked || current || busyId === o._id}
                                    onClick={() => {
                                      if (s === "cancelled" && !window.confirm("Order cancel karna hai? Stock wapas ho jayega."))
                                        return;
                                      changeStatus(o._id, s);
                                    }}
                                    className="rounded-full px-4 py-1.5 text-xs font-extrabold capitalize disabled:cursor-not-allowed disabled:opacity-40"
                                    style={current ? { background: RED, color: "#fff" } : FLAT_BTN}
                                  >
                                    {s}
                                  </motion.button>
                                );
                              })}
                            </div>
                            {locked && <p className="mt-2 text-xs text-neutral-500">Cancelled order ka status nahi badal sakta.</p>}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            );
          })}
        </section>
      </div>
    </main>
  );
}

export default AdminDashboard;