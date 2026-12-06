// components/HomeUi/Hero.jsx — full-width hero: bari headline + glass stat cards + neeche BEST SELLER cards.
// Sab kuch asli data se (koi demo nahi). Background photo apni lagani ho to HERO_IMAGE mein URL daalein.
import { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Plus, Check, Package, Flame } from "lucide-react";
import { ShopContext } from "../../context/ShopContext"; // path apne folder ke hisaab se
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { isOnSale, discountLabel, activeSaleName } from "../../utils/pricing";
import useBestSellers from "../../hooks/useBestSellers";
import PriceTag from "./PriceTag";
import HeroTop from "./HeroTop";

const LIME = "#C5F24E";
const INK = "#10140a";

// Apni background photo (Cloudinary/koi bhi https link). Khali chhodein to rang wala gradient chalega.
const HERO_IMAGE = "";

const PASTELS = ["#fde4ec", "#fdf1cc", "#e3e9fd", "#e2f5e0"];

function MiniCard({ product, i, tag }) {
  const { addToCart } = useContext(ShopContext);
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const [bad, setBad] = useState(false); // photo na khule to icon
  const img = bad ? "" : getProductImages(product)[0];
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
            <img src={imgSrc(img)} alt={product.title} onError={() => setBad(true)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <span className="grid h-full w-full place-items-center text-neutral-400"><Package className="h-8 w-8" /></span>
          )}
          {isOnSale(product) && (
            <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
              {discountLabel(product)}
            </span>
          )}
          {tag && (
            <span className="absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-extrabold" style={{ background: tag === "Best seller" ? LIME : "#fff", color: INK }}>
              {tag}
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

function Hero() {
  const { products } = useContext(ShopContext);
  const list = useMemo(() => (Array.isArray(products) ? products : []), [products]);
  const { bestSellers } = useBestSellers(3);

  // neeche ke 3 cards: asli best sellers; abhi koi order na ho to naye products
  // pehle asli best sellers, baqi jagah naye products se bhar jati hai (taake hamesha 3 cards dikhein)
  const bestIds = new Set(bestSellers.map((b) => String(b._id)));
  const cards = [...bestSellers, ...list.filter((p) => !bestIds.has(String(p._id)))].slice(0, 3);
  const bgProduct = cards.find((p) => getProductImages(p)[0]);

  const sale = useMemo(() => list.filter((p) => isOnSale(p)), [list]);
  const saleName = activeSaleName(list);
  const maxPct = sale.reduce((m, p) => Math.max(m, Math.round(Number(p.discountPercentage) || 0)), 0);

  return (
    <section className="bg-white pb-3">
      <div
        className="relative flex min-h-[620px] w-full flex-col justify-between overflow-hidden rounded-[36px] text-white lg:min-h-[640px]"
        style={{
          background: HERO_IMAGE
            ? `url(${HERO_IMAGE}) center/cover`
            : `radial-gradient(70% 90% at 100% 0%, rgba(212,175,55,.30), transparent 62%), radial-gradient(60% 70% at 0% 100%, rgba(212,175,55,.14), transparent 60%), ${INK}`,
        }}
      >
        {/* photo ke upar parh sakne ke liye halka andhera + lime glow */}
        {HERO_IMAGE && <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-black/10" />}
        {/* HERO_IMAGE na ho to top product ki photo bari kar ke background mein */}
        {!HERO_IMAGE && bgProduct && (
          <>
            <img
              src={imgSrc(getProductImages(bgProduct)[0])}
              alt=""
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover opacity-40 lg:w-3/5"
              style={{ maskImage: "linear-gradient(to left, black 35%, transparent)", WebkitMaskImage: "linear-gradient(to left, black 35%, transparent)" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
          </>
        )}

        {/* ---- top: search + categories (hero ke andar) ---- */}
        <div className="relative p-5 sm:p-8">
          <HeroTop />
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
                Featured
              </p>
              <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:overflow-visible">
                {cards.map((p, i) => (
                  <MiniCard key={p._id} product={p} i={i} tag={p.sold > 0 ? "Best seller" : "New"} />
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