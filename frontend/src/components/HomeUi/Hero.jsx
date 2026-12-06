// components/HomeUi/Hero.jsx — full-width hero: bari headline + glass stat cards + neeche BEST SELLER cards.
// Sab kuch asli data se (koi demo nahi). Background photo apni lagani ho to HERO_IMAGE mein URL daalein.
import { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Plus, Check, Truck, Package, Flame } from "lucide-react";
import { ShopContext } from "../../context/ShopContext"; // path apne folder ke hisaab se
import { imgSrc, getProductImages, FREE_SHIPPING_OVER } from "../../utils/Helpers";
import { isOnSale, discountLabel, activeSaleName } from "../../utils/pricing";
import useBestSellers from "../../hooks/useBestSellers";
import PriceTag from "./PriceTag";
import HeroTop from "./HeroTop";

const LIME = "#C5F24E";
const INK = "#10140a";

// Apni background photo (Cloudinary/koi bhi https link). Khali chhodein to rang wala gradient chalega.
const HERO_IMAGE = "";

const PASTELS = ["#fde4ec", "#fdf1cc", "#e3e9fd", "#e2f5e0"];

function MiniCard({ product, i }) {
  const { addToCart } = useContext(ShopContext);
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const img = getProductImages(product)[0];
  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
  const out = product.stock !== undefined && product.stock !== null && Number(product.stock) <= 0;

  const add = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (out) return;
    if (hasSizes) return navigate(`/product/${product._id}`); // pehle size chunna zaroori
    addToCart?.(product._id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 + i * 0.1 }}
      className="w-[190px] shrink-0 sm:w-[210px]"
    >
      <Link to={`/product/${product._id}`} className="group block rounded-[24px] bg-white p-2.5 text-neutral-900 shadow-xl">
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-2xl"
          style={{ background: PASTELS[i % PASTELS.length] }}
        >
          {img ? (
            <img src={imgSrc(img)} alt={product.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <span className="grid h-full w-full place-items-center text-neutral-400"><Package className="h-8 w-8" /></span>
          )}
          {isOnSale(product) && (
            <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
              {discountLabel(product)}
            </span>
          )}
        </div>
        <p className="mt-2.5 line-clamp-1 px-1 text-[13px] font-bold">{product.title}</p>
        <div className="flex items-center justify-between px-1 pb-1 pt-0.5">
          <PriceTag product={product} className="text-[13px] font-semibold text-neutral-600" oldClassName="text-[11px]" />
          <button
            onClick={add}
            disabled={out}
            aria-label={hasSizes ? "Select size" : "Add to cart"}
            className="grid h-8 w-8 place-items-center rounded-full text-white transition-colors disabled:opacity-40"
            style={{ background: added ? LIME : INK, color: added ? INK : "#fff" }}
          >
            {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>
      </Link>
    </motion.div>
  );
}

function Glass({ big, small }) {
  return (
    <div className="rounded-3xl border border-white/25 bg-white/10 px-5 py-3 text-right text-white backdrop-blur-md">
      <p className="text-3xl font-semibold leading-none">{big}</p>
      <p className="mt-1 text-[11px] leading-tight text-white/75">{small}</p>
    </div>
  );
}

function Hero() {
  const { products } = useContext(ShopContext);
  const list = useMemo(() => (Array.isArray(products) ? products : []), [products]);
  const { bestSellers } = useBestSellers(3);

  // neeche ke 3 cards: asli best sellers; abhi koi order na ho to naye products
  const hasBest = bestSellers.length > 0;
  const cards = (hasBest ? bestSellers : list).filter((p) => getProductImages(p)[0]).slice(0, 3);

  const sale = useMemo(() => list.filter((p) => isOnSale(p)), [list]);
  const saleName = activeSaleName(list);
  const maxPct = sale.reduce((m, p) => Math.max(m, Math.round(Number(p.discountPercentage) || 0)), 0);
  const categories = new Set(list.map((p) => p.category).filter(Boolean)).size;

  return (
    <section className="bg-white px-3 py-3 sm:px-6 lg:px-10">
      <HeroTop />
      <div
        className="relative mx-auto flex min-h-[620px] max-w-7xl flex-col justify-between overflow-hidden rounded-[36px] text-white lg:min-h-[640px]"
        style={{
          background: HERO_IMAGE
            ? `url(${HERO_IMAGE}) center/cover`
            : `radial-gradient(120% 90% at 85% 0%, #2c3d12 0%, ${INK} 55%), ${INK}`,
        }}
      >
        {/* photo ke upar parh sakne ke liye halka andhera + lime glow */}
        {HERO_IMAGE && <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-black/10" />}
        {/* HERO_IMAGE na ho to top product ki photo bari kar ke background mein */}
        {!HERO_IMAGE && cards[0] && (
          <>
            <img
              src={imgSrc(getProductImages(cards[0])[0])}
              alt=""
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover opacity-40 lg:w-3/5"
              style={{ maskImage: "linear-gradient(to left, black 35%, transparent)", WebkitMaskImage: "linear-gradient(to left, black 35%, transparent)" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
          </>
        )}

        {/* ---- top: chip + glass stats ---- */}
        <div className="relative flex flex-wrap items-start justify-between gap-4 p-5 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur-md">
            <Truck className="h-4 w-4" style={{ color: LIME }} />
            Cash on delivery • Free shipping over Rs. {FREE_SHIPPING_OVER}
          </span>

          <div className="hidden w-52 flex-col gap-3 lg:flex">
            {maxPct > 0 && <Glass big={`${maxPct}%`} small={`${saleName || "Sale"} — max discount`} />}
            <Glass big={list.length} small="products in stock" />
            <Glass big={categories} small="categories to explore" />
          </div>
        </div>

        {/* ---- bottom: headline (left) + best seller cards (right) ---- */}
        <div className="relative flex flex-col gap-8 p-5 pt-0 sm:p-8 sm:pt-0 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            {maxPct > 0 && (
              <span
                className="mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest"
                style={{ background: LIME, color: INK }}
              >
                <Flame className="h-3.5 w-3.5" /> {saleName || "Sale is live"}
              </span>
            )}
            <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              {maxPct > 0 ? (
                <>
                  Up to {maxPct}%
                  <br />
                  off, right now.
                </>
              ) : (
                <>
                  Shop the best,
                  <br />
                  pay on delivery.
                </>
              )}
            </h1>
            <p className="mt-5 max-w-md text-sm text-white/75 sm:text-base">
              Clothes, tech, shoes aur watches — pasand karein, cash on delivery ke saath seedha aap ke darwaze par.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-neutral-900"
              >
                Shop collection <ArrowRight className="h-4 w-4" />
              </Link>
              {maxPct > 0 && (
                <Link
                  to="/collection"
                  className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold backdrop-blur-md"
                >
                  View deals
                </Link>
              )}
            </div>
          </div>

          {cards.length > 0 && (
            <div className="min-w-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-white/70">
                {hasBest ? "Best sellers" : "New in"}
              </p>
              <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:overflow-visible">
                {cards.map((p, i) => (
                  <MiniCard key={p._id} product={p} i={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;