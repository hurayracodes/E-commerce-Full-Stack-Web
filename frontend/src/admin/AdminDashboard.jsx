// pages/AdminDashboard.jsx — white page par glass / mirror cards + motion + SVG charts.
// Koi nayi library nahi chahiye (sirf motion, lucide-react, axios jo pehle se hain).
// React Bits jaisay effects (SpotlightCard, TiltedCard, CountUp, ShinyText) is file mein hi bane hain.
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
} from "motion/react";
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

// status ke rang (dark glass par nazar aane wale)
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
// bright=true: red panel ke andar (donut); warna white bg par gehre rang
const toneOf = (s, i = 0, bright = false) =>
  bright ? TONES_BRIGHT[s] || FALLBACK_BRIGHT[i % 6] : TONES[s] || FALLBACK_TONES[i % 6];

const INK = "#10140a";

// white page par halka frosted glass
const GLASS = {
  background: "linear-gradient(135deg, rgba(255,255,255,.95) 0%, rgba(244,244,246,.75) 55%, rgba(255,255,255,.9) 100%)",
  backdropFilter: "blur(18px) saturate(150%)",
  WebkitBackdropFilter: "blur(18px) saturate(150%)",
  border: "1px solid rgba(16,20,10,.09)",
  boxShadow: "inset 0 1px 0 #fff, inset 0 -1px 0 rgba(16,20,10,.04), 0 18px 36px -18px rgba(16,20,10,.28)",
};

// upar ka ek hi bara red background (is par alag alag glass cards rakhe hain)
const RED_PANEL = {
  background:
    "radial-gradient(520px circle at 8% 0%, rgba(255,125,95,.5), transparent 60%), radial-gradient(460px circle at 95% 100%, rgba(255,60,30,.4), transparent 60%), linear-gradient(135deg, #c81c0a 0%, #7d0a00 50%, #340400 100%)",
  border: "1px solid rgba(255,255,255,.3)",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(255,255,255,.08), 0 28px 50px -22px rgba(110,9,0,.7)",
};

// red panel ke upar rakhe alag alag glass cards
const GLASS_ON_RED = {
  background: "linear-gradient(135deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,.07) 55%, rgba(255,255,255,.15) 100%)",
  backdropFilter: "blur(14px) saturate(140%)",
  WebkitBackdropFilter: "blur(14px) saturate(140%)",
  border: "1px solid rgba(255,255,255,.32)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(255,255,255,.06), 0 16px 30px -16px rgba(0,0,0,.55)",
};

const CSS = `
@keyframes shiny { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
.shiny-text {
  background: linear-gradient(110deg, #10140a 35%, #d9260f 50%, #10140a 65%);
  background-size: 200% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: shiny 4s linear infinite;
}
.admin-scroll::-webkit-scrollbar { height: 0 }
`;

/* ------- React Bits style: SpotlightCard + TiltedCard (glass / mirror) ------- */
function GlassCard({ children, className = "", tilt = false, tone = "light", glow, style, ...rest }) {
  const dark = tone === "red";
  glow = glow || (dark ? "rgba(255,255,255,.28)" : "rgba(180,20,0,.10)");
  const ref = useRef(null);
  const px = useMotionValue(-300);
  const py = useMotionValue(-300);
  const nx = useMotionValue(0.5);
  const ny = useMotionValue(0.5);
  const rotX = useSpring(useTransform(ny, [0, 1], [8, -8]), { stiffness: 220, damping: 20 });
  const rotY = useSpring(useTransform(nx, [0, 1], [-8, 8]), { stiffness: 220, damping: 20 });
  const spot = useMotionTemplate`radial-gradient(280px circle at ${px}px ${py}px, ${glow}, transparent 70%)`;

  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    px.set(e.clientX - r.left);
    py.set(e.clientY - r.top);
    nx.set((e.clientX - r.left) / r.width);
    ny.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    px.set(-300);
    py.set(-300);
    nx.set(0.5);
    ny.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      className={`group relative overflow-hidden ${dark ? "text-white" : ""} ${className}`}
      style={{
        ...(dark ? GLASS_ON_RED : GLASS),
        ...(tilt ? { rotateX: rotX, rotateY: rotY, transformPerspective: 900 } : null),
        ...style,
      }}
      {...rest}
    >
      {/* mouse ke saath chalne wali roshni */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: spot }} />
      {/* shaishay ki chamak (hover par guzarti hai) */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-[20deg] bg-gradient-to-r from-transparent ${dark ? "via-white/25" : "via-red-900/10"} to-transparent opacity-0 transition-all duration-[900ms] ease-out group-hover:translate-x-[550%] group-hover:opacity-100`}
      />
      {/* glass: upar ki chamak + tirchhi reflection */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[inherit] bg-gradient-to-b from-white/[.2] to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -right-8 top-0 h-full w-24 -skew-x-[20deg] bg-white/[.07]" />
      {/* upar ki mirror line */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent ${dark ? "via-white/80" : "via-red-900/25"} to-transparent`}
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

/* ---------------- React Bits style: CountUp ---------------- */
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

/* ---------------- Stat card ---------------- */
function StatCard({ icon: Icon, label, value, format, accent, i }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.1 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
    >
      <GlassCard tilt tone="red" className="rounded-3xl p-5">
        <div className="flex items-start justify-between">
          <span
            className="grid h-10 w-10 place-items-center rounded-2xl"
            style={{ background: `${accent}26`, color: accent, boxShadow: `inset 0 0 0 1px ${accent}55` }}
          >
            <Icon className="h-5 w-5" />
          </span>
          <span className="h-2 w-2 rounded-full" style={{ background: accent, boxShadow: `0 0 12px ${accent}` }} />
        </div>
        <p
          className="mt-4 text-3xl font-black tracking-tight text-white"
          style={{ textShadow: "0 1px 0 rgba(255,255,255,.35), 0 3px 6px rgba(0,0,0,.55), 0 8px 18px rgba(0,0,0,.45)" }}
        >
          <CountUp value={value} format={format} />
        </p>
        <p
          className="text-[11px] font-bold uppercase tracking-wider text-white/90"
          style={{ textShadow: "0 1px 2px rgba(0,0,0,.35)" }}
        >
          {label}
        </p>
      </GlassCard>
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
                style={{ filter: `drop-shadow(0 2px 4px ${toneOf(s, i, true)}55)` }}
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
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: toneOf(s, i, true), boxShadow: `0 0 6px ${toneOf(s, i, true)}88` }} />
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
        <div key={d.key} className="group/bar flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${d.n} orders • ${money(d.sum)}`}>
          <span className="text-[11px] font-black text-white/90">{d.n}</span>
          <motion.div
            className="w-full rounded-t-xl"
            style={{
              originY: 1,
              height: `${Math.max((d.n / max) * 100, 4)}%`,
              background: "linear-gradient(180deg, #ffd2c9 0%, #ff4a30 55%, #a80d00 100%)",
              boxShadow: "0 8px 18px -6px rgba(217,38,15,.45), inset 0 1px 0 rgba(255,255,255,.6)",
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
        <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-700" style={GLASS}>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Live
        </div>
        <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-700" style={GLASS}>
          <motion.span
            key={text}
            initial={{ rotate: -90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="flex"
            style={{ color: RED }}
          >
            <Icon className="h-3.5 w-3.5" />
          </motion.span>
          {date}
        </div>
      </div>
      <h1 key={text} className="text-3xl font-black tracking-tight sm:text-5xl" aria-label={`${text}, ${name}`}>
        {words.map((w, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 22, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.55, delay: 0.1 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
            className={`inline-block ${w === null ? "shiny-text" : ""}`}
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
    <main
      className="relative min-h-screen overflow-hidden bg-white px-4 py-8 text-neutral-900 sm:px-6 lg:px-10"
    >
      <style>{CSS}</style>

      <div className="relative mx-auto max-w-6xl">
        {/* header */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <GreetingTitle name={adminName} />
            <p className="mt-2 text-sm text-neutral-500">
              Admin Dashboard • Naye orders har 5 seconds mein automatically dikhte hain — browser refresh ki zaroorat nahi.
            </p>
          </div>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={load}
              className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-neutral-900"
              style={GLASS}
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </motion.button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/create-product"
                className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white"
                style={{ background: RED, boxShadow: "0 10px 26px -8px rgba(138,13,0,.55)" }}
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
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold text-white"
              style={{ background: RED, boxShadow: "0 12px 32px -10px rgba(138,13,0,.6)" }}
            >
              <motion.span animate={{ rotate: [0, -18, 18, -12, 12, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6 }}>
                <Bell className="h-4 w-4" />
              </motion.span>
              {newCount} naya order aaya hai — click karke dismiss karein
            </motion.button>
          )}
        </AnimatePresence>

        {/* ek hi red background: andar stats + graphics ke alag alag glass cards */}
        <div className="relative mt-6 overflow-hidden rounded-[2rem] p-3 sm:p-4" style={RED_PANEL}>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/15 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute -right-10 top-0 h-full w-32 -skew-x-[20deg] bg-white/[.06]" />
        <section className="relative grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard i={0} icon={ClipboardList} label="Total orders" value={stats?.total} accent="#ffffff" />
          <StatCard i={1} icon={Clock} label="Pending" value={stats?.counts?.pending} accent="#fbbf24" />
          <StatCard i={2} icon={CalendarDays} label="Aaj ke orders" value={stats?.today} accent="#60a5fa" />
          <StatCard
            i={3}
            icon={Wallet}
            label="Revenue (delivered)"
            value={stats?.revenue}
            format={(n) => money(Math.round(n))}
            accent="#4ade80"
          />
        </section>

        {/* graphics */}
        <section className="relative mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.45 }}>
            <GlassCard tone="red" className="h-full rounded-3xl p-5">
              <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70">
                <TrendingUp className="h-4 w-4" /> Pichhle 7 din ke orders
              </h2>
              <WeekBars orders={allOrders} />
            </GlassCard>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.55 }}>
            <GlassCard tone="red" className="h-full rounded-3xl p-5">
              <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70">
                <PieChart className="h-4 w-4" /> Status ka hissa
              </h2>
              <Donut counts={stats?.counts} total={stats?.total} />
            </GlassCard>
          </motion.div>
        </section>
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
                style={active ? { color: "#fff" } : { ...GLASS, color: INK }}
              >
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ background: RED, boxShadow: "0 8px 22px -6px rgba(138,13,0,.55)" }}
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
                <GlassCard
                  className="rounded-3xl"
                  style={isNew ? { borderColor: RED, boxShadow: `${GLASS.boxShadow}, 0 0 0 1px ${RED}, 0 0 30px rgba(138,13,0,.25)` } : undefined}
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
                      style={{ background: `${tone}26`, color: tone, boxShadow: `inset 0 0 0 1px ${tone}66` }}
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
                                    style={current ? { background: RED, color: "#fff" } : { ...GLASS, color: INK }}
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
                </GlassCard>
              </motion.article>
            );
          })}
        </section>
      </div>
    </main>
  );
}

export default AdminDashboard;