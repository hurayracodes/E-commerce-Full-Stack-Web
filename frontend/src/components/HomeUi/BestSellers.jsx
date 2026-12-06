// src/components/HomeUi/BestSellers.jsx  (NAYI file) — Hero ke neeche "Best Sellers" ranked row.
// Sirf tab dikhta hai jab kam az kam 1 order ho chuka ho (asli sales data).
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { isOnSale, discountLabel } from "../../utils/pricing";
import useBestSellers from "../../hooks/useBestSellers";
import PriceTag from "./PriceTag";

const LIME = "#C5F24E";
const INK = "#10140a";

export default function BestSellers() {
  const { bestSellers } = useBestSellers(8);
  if (!bestSellers.length) return null;

  return (
    <section className="bg-white px-4 py-10 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-3xl font-black tracking-tight">Best Sellers</h2>
          <Link to="/collection" className="text-sm font-bold underline underline-offset-4">
            View all
          </Link>
        </div>

        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
          {bestSellers.map((p, i) => {
            const img = getProductImages(p)[0];
            return (
              <Link
                key={p._id}
                to={`/product/${p._id}`}
                className="group w-48 shrink-0 snap-start sm:w-56"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-100">
                  {img ? (
                    <img src={imgSrc(img)} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-neutral-300"><Package className="h-10 w-10" /></span>
                  )}
                  <span className="absolute left-3 top-3 grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs font-black" style={{ background: i === 0 ? LIME : "#fff", color: INK }}>
                    #{i + 1}
                  </span>
                  {isOnSale(p) && (
                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
                      {discountLabel(p)}
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-1 text-sm font-extrabold">{p.title}</p>
                <div className="flex items-center justify-between">
                  <PriceTag product={p} className="text-sm font-black" oldClassName="text-xs" />
                  <span className="text-xs font-semibold text-neutral-500">{p.sold} sold</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}