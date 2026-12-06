// Hero ke upar: search box + gol category strip, product data se categories.
import { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, LayoutGrid, Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { imgSrc, getProductImages } from "../../utils/Helpers";

const LIME = "#C5F24E";
const INK = "#10140a";
const norm = (s) => String(s ?? "").trim().toLowerCase();

// photo na khule to agli try, sab fail hon to icon
function Bubble({ covers, fallback: Fallback }) {
  const [i, setI] = useState(0);
  const src = covers[i];
  if (!src) return <Fallback className="h-7 w-7 text-neutral-400" />;
  return (
    <img
      src={imgSrc(src)}
      alt=""
      onError={() => setI((n) => n + 1)}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
    />
  );
}

export default function HeroTop() {
  const { products } = useContext(ShopContext);
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const items = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    const grouped = new Map();
    list.forEach((product) => {
      const name = String(product.category ?? "").trim();
      if (!name) return;
      const key = norm(name);
      const category = grouped.get(key) || { name, count: 0, covers: [] };
      category.count += 1;
      const cover = getProductImages(product)[0];
      if (cover) category.covers.push(cover);
      grouped.set(key, category);
    });
    return Array.from(grouped.values());
  }, [products]);

  const submit = (e) => {
    e.preventDefault();
    const s = q.trim();
    navigate(s ? `/collection?search=${encodeURIComponent(s)}` : "/collection");
  };

  return (
    <div className="mx-auto max-w-7xl pb-3 pt-1">
      {/* search */}
      <form onSubmit={submit} className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products…"
          aria-label="Search products"
          className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-3.5 pl-12 pr-28 text-sm font-medium text-neutral-900 outline-none transition-colors focus:border-neutral-900 focus:bg-white"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full px-5 py-2.5 text-sm font-extrabold"
          style={{ background: INK, color: LIME }}
        >
          Search
        </button>
      </form>

      {/* categories */}
      {items.length > 0 && (
        <nav aria-label="Categories" className="-mx-1 mt-5 flex gap-5 overflow-x-auto px-1 pb-2 sm:gap-7">
          <Link to="/collection" className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-24">
            <span className="grid h-16 w-16 place-items-center rounded-full sm:h-20 sm:w-20" style={{ background: LIME, color: INK }}>
              <LayoutGrid className="h-6 w-6" />
            </span>
            <span className="text-xs font-bold text-neutral-900 sm:text-sm">All</span>
          </Link>

          {items.map((c) => (
            <Link
              key={c.name}
              to={`/collection?category=${encodeURIComponent(c.name)}`}
              className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-24"
            >
              <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-neutral-100 ring-2 ring-transparent transition-all group-hover:ring-[#C5F24E] sm:h-20 sm:w-20">
                <Bubble covers={c.covers} fallback={Package} />
              </span>
              <span className="line-clamp-2 text-xs font-bold leading-tight text-neutral-900 sm:text-sm">{c.name}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}