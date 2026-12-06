// components/HomeUi/HeroTop.jsx — Hero ke ANDAR: search box + gol category strip (dark background ke liye).
import { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, LayoutGrid, Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { PRODUCT_CATEGORIES } from "../../utils/categories";

const LIME = "#C5F24E";
const INK = "#10140a";
const norm = (s) => String(s ?? "").trim().toLowerCase();

// photo na khule to agli try, sab fail hon to icon
function Bubble({ covers, fallback: Fallback }) {
  const [i, setI] = useState(0);
  const src = covers[i];
  if (!src) return <Fallback className="h-7 w-7 text-white/50" />;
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
      if (!PRODUCT_CATEGORIES.includes(name)) return;
      const key = norm(name);
      const category = grouped.get(key) || { name, count: 0, covers: [] };
      category.count += 1;
      const cover = getProductImages(product)[0];
      if (cover) category.covers.push(cover);
      grouped.set(key, category);
    });
    return Array.from(grouped.values());
  }, [products]);

  const searchResults = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return (Array.isArray(products) ? products : [])
      .filter((product) => String(product.title || "").toLowerCase().includes(query))
      .slice(0, 5);
  }, [products, q]);

  const showAllResults = () => {
    const query = q.trim();
    navigate(query ? `/collection?search=${encodeURIComponent(query)}` : "/collection");
  };

  const submit = (e) => {
    e.preventDefault();
    showAllResults();
  };

  return (
    <div>
      {/* search */}
      <form onSubmit={submit} className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-white/60" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products…"
          aria-label="Search products"
          aria-expanded={Boolean(q.trim())}
          aria-controls="hero-search-results"
          className="w-full rounded-full py-3.5 pl-12 pr-28 text-sm font-medium text-white outline-none backdrop-blur-md placeholder:text-white/60"
          style={{
            background: "rgba(255,255,255,0.10)",
            border: "1px solid rgba(255,255,255,0.30)",
            color: "#fff",
          }}
          onFocus={(e) => (e.target.style.borderColor = LIME)}
          onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.30)")}
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full px-5 py-2.5 text-sm font-extrabold"
          style={{ background: INK, color: LIME }}
        >
          Search
        </button>
        {q.trim() && (
          <div
            id="hero-search-results"
            className="absolute left-0 right-0 top-full z-20 mt-2 rounded-2xl border border-neutral-200 bg-white p-2 text-neutral-900 shadow-xl"
            role="listbox"
            aria-label="Product search results"
          >
            {searchResults.length ? (
              searchResults.map((product) => (
                <button
                  key={product._id || product.id || product.title}
                  type="button"
                  role="option"
                  aria-selected="false"
                  onClick={() => {
                    const id = product._id || product.id;
                    if (id) navigate(`/product/${id}`);
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-neutral-100"
                >
                  <span className="block truncate text-sm font-bold">{product.title}</span>
                  {PRODUCT_CATEGORIES.includes(product.category) && (
                    <span className="block truncate text-xs text-neutral-500">
                      {product.category}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <p className="px-3 py-2 text-sm text-neutral-500">No matching products yet.</p>
            )}
            <button
              type="button"
              onClick={showAllResults}
              className="mt-1 w-full rounded-xl border-t border-neutral-100 px-3 py-2 text-left text-sm font-bold text-neutral-900 hover:bg-neutral-50"
            >
              View all results
            </button>
          </div>
        )}
      </form>

      {/* categories */}
      {items.length > 0 && (
        <nav aria-label="Categories" className="-mx-1 mt-5 flex gap-5 overflow-x-auto px-1 pb-2 sm:gap-7">
          <Link to="/collection" className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-24">
            <span className="grid h-16 w-16 place-items-center rounded-full sm:h-20 sm:w-20" style={{ background: LIME, color: INK }}>
              <LayoutGrid className="h-6 w-6" />
            </span>
            <span className="text-xs font-bold text-white sm:text-sm">All</span>
          </Link>

          {items.map((c) => (
            <Link
              key={c.name}
              to={`/collection?category=${encodeURIComponent(c.name)}`}
              className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-24"
            >
              <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-white/10 ring-2 ring-white/20 transition-all group-hover:ring-[#C5F24E] sm:h-20 sm:w-20">
                <Bubble covers={c.covers} fallback={Package} />
              </span>
              <span className="line-clamp-2 text-xs font-bold leading-tight text-white sm:text-sm">{c.name}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}