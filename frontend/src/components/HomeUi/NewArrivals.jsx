// components/HomeUi/NewArrivals.jsx (NAYI file) — sab se naye 8 products.
import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { isOnSale, discountLabel } from "../../utils/pricing";
import PriceTag from "./PriceTag";

export default function NewArrivals({ limit = 8 }) {
  const { products } = useContext(ShopContext);

  // API pehle se naye-pehle sort karti hai; phir bhi createdAt se pakka karte hain
  const items = useMemo(() => {
    const list = Array.isArray(products) ? [...products] : [];
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list.slice(0, limit);
  }, [products, limit]);

  if (!items.length) return null;

  return (
    <section className="bg-white px-4 py-12 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-black tracking-tight">New arrivals</h2>
          <Link to="/collection" className="text-sm font-bold underline underline-offset-4">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((p) => {
            const img = getProductImages(p)[0];
            const out = p.stock !== undefined && p.stock !== null && Number(p.stock) <= 0;
            return (
              <Link key={p._id} to={`/product/${p._id}`} className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-100">
                  {img ? (
                    <img src={imgSrc(img)} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-neutral-300"><Package className="h-10 w-10" /></span>
                  )}
                  {isOnSale(p) && (
                    <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
                      {discountLabel(p)}
                    </span>
                  )}
                  {out && (
                    <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-black text-red-600">
                      Out of stock
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-1 text-sm font-extrabold">{p.title}</p>
                <p className="text-xs text-neutral-500">{p.category}</p>
                <PriceTag product={p} className="text-sm font-black" oldClassName="text-xs" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}