// components/HomeUi/CategoryTiles.jsx (NAYI file) — "Shop by category": har category ki tile, asli product ki photo se.
import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext";
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { PRODUCT_CATEGORIES } from "../../utils/categories";

const LIME = "#C5F24E";
const INK = "#10140a";
const norm = (s) => String(s ?? "").trim().toLowerCase();

// photo na khule (file gum/ghalat link) to agli photo, aur sab fail hon to icon
function Cover({ covers, alt }) {
  const [i, setI] = useState(0);
  const src = covers[i];
  if (!src) {
    return (
      <span className="absolute inset-0 grid place-items-center text-neutral-400">
        <Package className="h-10 w-10" />
      </span>
    );
  }
  return (
    <img
      src={imgSrc(src)}
      alt={alt}
      onError={() => setI((n) => n + 1)}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
    />
  );
}

export default function CategoryTiles() {
  const { products } = useContext(ShopContext);

  const tiles = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    return PRODUCT_CATEGORIES.map((name) => {
      const items = list.filter((p) => norm(p.category) === norm(name));
      // is category ke saare products ki photos (jo khul na sake unhe chhod kar agli try hoti hai)
      const covers = items.map((p) => getProductImages(p)[0]).filter(Boolean);
      return { name, count: items.length, covers };
    }).filter((t) => t.count > 0); // khali category nahi dikhate
  }, [products]);

  if (!tiles.length) return null;

  return (
    <section className="bg-white px-4 py-12 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-black tracking-tight">Shop by category</h2>
          <Link to="/collection" className="text-sm font-bold underline underline-offset-4">
            All products
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {tiles.map((t) => (
            <Link
              key={t.name}
              to={`/collection?category=${encodeURIComponent(t.name)}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-200"
            >
              <Cover covers={t.covers} alt={t.name} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
                <div>
                  <p className="text-lg font-black leading-tight">{t.name}</p>
                  <p className="text-xs font-semibold text-white/75">
                    {t.count} item{t.count !== 1 && "s"}
                  </p>
                </div>
                <span
                  className="grid h-9 w-9 place-items-center rounded-full transition-transform group-hover:rotate-45"
                  style={{ background: LIME, color: INK }}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}