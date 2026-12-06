// src/components/HomeUi/SaleBanner.jsx  (NAYI file)
// Jab koi sale chal rahi ho tab hi dikhta hai. Sab se bara discount dikhata hai.
import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { isOnSale, activeSaleName } from "../../utils/pricing";

const LIME = "#C5F24E";
const INK = "#10140a";

export default function SaleBanner() {
  const { products } = useContext(ShopContext);
  const maxPct = useMemo(() => {
    const on = Array.isArray(products) ? products.filter((p) => isOnSale(p)) : [];
    return on.reduce((m, p) => Math.max(m, Number(p.discountPercentage) || 0), 0);
  }, [products]);
  const name = useMemo(() => activeSaleName(products), [products]);
  if (!maxPct) return null;

  return (
    <div className="px-4 pt-6 sm:px-6 lg:px-10">
      <div
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5"
        style={{ background: INK, color: LIME }}
      >
        <p className="text-lg font-black sm:text-2xl">{name || "SALE"} is live — {Math.round(maxPct)}% tak off!</p>
        <Link
          to="/collection"
          className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
          style={{ background: LIME, color: INK }}
        >
          Shop deals <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}