// components/HomeUi/NewArrivals.jsx — "stacked fan" carousel: beech mein bara card, dono taraf ghoomte hue.
// Drag karein ya neeche ke < > buttons se agla product. Beech wale card par click = product page.
// (21st.dev carousel-07 ka JS/Tailwind version; shadcn/TypeScript ki zarurat nahi)
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  animate,
} from "motion/react";
import { ChevronLeft, ChevronRight, ArrowUpRight, Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { isOnSale, discountLabel } from "../../utils/pricing";
import PriceTag from "./PriceTag";

const LIME = "#C5F24E";
const INK = "#10140a";
const MAX = 7;

const getConfig = (w) =>
  w < 640
    ? { distanceDivisor: 120, velocityDivisor: 500, sensitivity: 180, x: 90, y: 20, rot: 8, scale: 0.06 }
    : w < 1024
    ? { distanceDivisor: 160, velocityDivisor: 650, sensitivity: 220, x: 130, y: 30, rot: 10, scale: 0.09 }
    : { distanceDivisor: 200, velocityDivisor: 800, sensitivity: 250, x: 170, y: 40, rot: 12, scale: 0.12 };

const mod = (n, m) => ((n % m) + m) % m;

function Card({ product, index, total, progress, config }) {
  const offset = useTransform(progress, (p) => {
    let diff = (index - p) % total;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  });
  const x = useTransform(offset, (o) => o * config.x);
  const rotate = useTransform(offset, (o) => (Math.abs(o) < 0.05 ? 0 : o * config.rot));
  const y = useTransform(offset, (o) => (Math.abs(o) < 0.05 ? 0 : Math.abs(o) * config.y));
  const scale = useTransform(offset, (o) => 1 - Math.abs(o) * config.scale);
  const opacity = useTransform(offset, (o) => {
    const edge = total / 2;
    const a = Math.abs(o);
    return a <= edge - 0.5 ? 1 : Math.max(0, (edge - a) / 0.5);
  });
  const zIndex = useTransform(offset, (o) => Math.round(100 - Math.abs(o) * 10));
  const shade = useTransform(offset, [-2, -0.5, 0, 0.5, 2], [0.5, 0.2, 0, 0.2, 0.5]);
  const textOpacity = useTransform(offset, [-0.5, 0, 0.5], [0, 1, 0]);

  const [bad, setBad] = useState(false);
  const img = bad ? "" : getProductImages(product)[0];

  return (
    <motion.div
      data-card-index={index}
      style={{ x, rotate, y, scale, opacity, zIndex }}
      className="group pointer-events-none absolute h-56 w-44 overflow-hidden rounded-2xl bg-neutral-800 sm:h-80 sm:w-56 lg:h-96 lg:w-64"
    >
      {img ? (
        <img
          src={imgSrc(img)}
          alt={product.title}
          draggable={false}
          onError={() => setBad(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-neutral-500">
          <Package className="h-12 w-12" />
        </span>
      )}

      <motion.div style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-black" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

      <span
        className="absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest sm:right-5 sm:top-5 sm:text-xs"
        style={isOnSale(product) ? { background: "#dc2626", color: "#fff" } : { background: "rgba(255,255,255,.95)", color: "#000" }}
      >
        {isOnSale(product) ? discountLabel(product) : product.category || "New"}
      </span>

      <motion.div
        style={{ opacity: textOpacity }}
        className="absolute inset-x-3 bottom-5 text-center text-white sm:inset-x-5 sm:bottom-8 sm:text-left"
      >
        <p className="line-clamp-2 text-sm font-bold leading-tight drop-shadow-md sm:text-lg lg:text-xl">
          {product.title}
        </p>
      </motion.div>
    </motion.div>
  );
}

export default function NewArrivals({ limit = MAX }) {
  const { products } = useContext(ShopContext);
  const navigate = useNavigate();

  // sab se naye products (jin ki photo ho)
  const items = useMemo(() => {
    const list = Array.isArray(products) ? [...products] : [];
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list.slice(0, limit); // photo na bhi ho to product dikhta hai (icon ke saath)
  }, [products, limit]);
  const total = items.length;

  const progress = useMotionValue(0);
  const startProgress = useRef(0);
  const [width, setWidth] = useState(typeof window === "undefined" ? 1200 : window.innerWidth);
  const [current, setCurrent] = useState(0);
  const stageRef = useRef(null);
  const [overCard, setOverCard] = useState(false); // mouse beech wale card ke upar hai?

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const config = useMemo(() => getConfig(width), [width]);

  useMotionValueEvent(progress, "change", (p) => {
    if (total) setCurrent(mod(Math.round(p), total));
  });

  if (!total) return null;
  const product = items[Math.min(current, total - 1)];

  const goTo = (target) =>
    animate(progress, target, { type: "spring", stiffness: 200, damping: 30, mass: 1 });
  const step = (dir) => goTo(Math.round(progress.get()) + dir);

  // Beech wale card ka asli dabba (screen par). Sirf isi par click se product khulta hai.
  const centerRect = () => {
    const idx = mod(Math.round(progress.get()), total);
    return stageRef.current?.querySelector(`[data-card-index="${idx}"]`)?.getBoundingClientRect() || null;
  };
  const inside = (e, r) => r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;

  const onPointerMove = (e) => {
    const on = !!inside(e, centerRect());
    if (on !== overCard) setOverCard(on);
  };

  const onTap = (e) => {
    // drag ke baad ya card ghoomte waqt (abhi settle nahi hua) kuch nahi khulta
    if (Math.abs(progress.get() - Math.round(progress.get())) > 0.12) return;
    if (inside(e, centerRect())) navigate(`/product/${product._id}`);
  };

  const onDragEnd = (_, info) => {
    const shift = -info.offset.x / config.distanceDivisor + -info.velocity.x / config.velocityDivisor;
    const t = Math.max(-3, Math.min(3, Math.round(shift)));
    goTo(Math.round(startProgress.current) + t);
  };

  return (
    <section className="relative z-0 bg-white px-3 py-8 sm:px-6 lg:px-10">
      <div
        className="isolate mx-auto max-w-7xl overflow-hidden rounded-[36px] px-4 py-10 text-white sm:px-8"
        style={{
          background: `radial-gradient(70% 90% at 100% 0%, rgba(212,175,55,.28), transparent 62%), radial-gradient(60% 70% at 0% 100%, rgba(212,175,55,.14), transparent 60%), ${INK}`,
        }}
      >
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
            New <span style={{ color: LIME }}>arrivals</span>
          </h2>
          <Link to="/collection" className="text-sm font-bold text-white/70 underline underline-offset-4 hover:text-white">
            View all
          </Link>
        </div>

        {/* cards */}
        <div ref={stageRef} className="relative isolate mx-auto mt-6 flex h-[22rem] w-full select-none items-center justify-center overflow-hidden sm:h-[28rem] lg:h-[32rem]">
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0}
            onDragStart={() => (startProgress.current = progress.get())}
            onDrag={(_, info) => progress.set(progress.get() - info.delta.x / config.sensitivity)}
            onDragEnd={onDragEnd}
            onTap={(e) => onTap(e)}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setOverCard(false)}
            className={`absolute inset-0 z-50 active:cursor-grabbing ${overCard ? "cursor-pointer" : "cursor-grab"}`}
          />
          {items.map((p, i) => (
            <Card key={p._id} product={p} index={i} total={total} progress={progress} config={config} />
          ))}
        </div>

        {/* buttons + current product */}
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => step(-1)}
              disabled={total < 2}
              aria-label="Previous product"
              className="grid h-12 w-12 place-items-center rounded-full border border-white/25 transition-colors hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => step(1)}
              disabled={total < 2}
              aria-label="Next product"
              className="grid h-12 w-12 place-items-center rounded-full transition-transform hover:scale-105 disabled:opacity-30"
              style={{ background: LIME, color: INK }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="ml-2 text-sm font-semibold tabular-nums text-white/60">
              {Math.min(current, total - 1) + 1} / {total}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-center sm:text-right">
              <p className="line-clamp-1 max-w-[16rem] text-base font-extrabold">{product.title}</p>
              <div className="flex justify-center sm:justify-end">
                <PriceTag product={product} className="text-base font-black" oldClassName="text-xs !text-white/50" />
              </div>
            </div>
            <Link
              to={`/product/${product._id}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-neutral-900"
            >
              View <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}