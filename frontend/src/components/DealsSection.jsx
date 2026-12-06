// src/components/HomeUi/DealsSection.jsx  (NAYI file)
// Home par "Hot Deals": wo products jin par abhi sale chal rahi hai.
import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { Flame, Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { isOnSale, discountLabel, activeSaleName } from "../../utils/pricing";
import { imgSrc, getProductImages } from "../../utils/Helpers";
import useCountdown from "../../hooks/useCountdown";
import PriceTag from "./PriceTag";

const LIME = "#C5F24E";
const INK = "#10140a";

function Timer({ end }) {
  const t = useCountdown(end);
  if (!t || t.done) return null;
  const pad = (n) => String(n).padStart(2, "0");
  return (
    <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs font-bold tabular-nums text-white">
      {t.days > 0 && `${t.days}d `}
      {pad(t.hours)}:{pad(t.minutes)}:{pad(t.seconds)}
    </span>
  );
}

export default function DealsSection({ limit = 8 }) {
  const { products } = useContext(ShopContext);
  const deals = useMemo(
    () => (Array.isArray(products) ? products.filter((p) => isOnSale(p)).slice(0, limit) : []),
    [products, limit]
  );
  const saleName = activeSaleName(deals);
  if (!deals.length) return null;

  // sab se jaldi khatam hone wali sale ka timer
  const ends = deals.map((p) => p.saleEndsAt).filter(Boolean).sort();
  const soonest = ends[0];

  return (
    <section className="bg-white px-4 py-12 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-3xl font-black tracking-tight">
            <Flame className="h-7 w-7 text-red-500" /> {saleName || "Hot Deals"}
          </h2>
          {soonest && <Timer end={soonest} />}
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {deals.map((p) => {
            const img = getProductImages(p)[0];
            return (
              <Link
                key={p._id}
                to={`/product/${p._id}`}
                className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:shadow-lg"
              >
                <div className="relative aspect-square overflow-hidden bg-neutral-100">
                  {img ? (
                    <img src={imgSrc(img)} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-neutral-300"><Package className="h-10 w-10" /></span>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
                    {discountLabel(p)}
                  </span>
                </div>
                <div className="p-3">
                  <p className="line-clamp-1 text-sm font-bold">{p.title}</p>
                  <PriceTag product={p} className="text-base font-black" oldClassName="text-xs" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}