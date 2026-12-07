// components/HomeUi/Hero.jsx — hero: search + categories (andar), bara headline, neeche asli BEST SELLER cards.
// Background sirf rang ka (halka sky blue + kala), photo nahi. Mouse ke paas "paani ka daira" effect (motion).
import { useContext, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Plus, Check, Package } from "lucide-react";
import { ShopContext } from "../../context/ShopContext"; // path apne folder ke hisaab se
import { imgSrc, getProductImages } from "../../utils/Helpers";
import { isOnSale, discountLabel } from "../../utils/pricing";
import useBestSellers from "../../hooks/useBestSellers";
import PriceTag from "./PriceTag";
import HeroTop from "./HeroTop";
import HeroBackdrop from "./HeroBackdrop";
import { PRODUCT_CATEGORIES } from "../../utils/categories";
// Google Fonts (headline: Bricolage Grotesque, baqi text: DM Sans). index.html mein kuch lagane ki zarurat nahi.
const FONT_CSS =
  "@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=DM+Sans:wght@400;500;600;700&display=swap');";

const LIME = "#C5F24E";
const INK = "#10140a";

// Apni background photo lagani ho to link yahan daalein. Khali = sirf rang (jaisa ab hai).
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
      className="w-[170px] shrink-0 sm:w-[190px] lg:w-[180px]"
    >
      <Link to={`/product/${product._id}`} className="group block rounded-[24px] border border-black/5 bg-white p-2.5 text-neutral-900 shadow-[0_10px_30px_rgba(16,20,10,0.12)]">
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
  const list = Array.isArray(products) ? products : [];
  const { bestSellers } = useBestSellers(3);
  const heroRef = useRef(null);

  const names = [...new Set(
    list
      .map((product) => String(product.category ?? "").trim())
      .filter((name) => PRODUCT_CATEGORIES.includes(name))
  )].map((name) => name.toLowerCase());
  const catText =
    names.length > 1 ? `${names.slice(0, -1).join(", ")} aur ${names[names.length - 1]}` : names[0] || "products";

  // Neeche ke cards: SIRF asli best sellers (jo bik chuke hain), zyada se zyada 3. Baqi products se bharte nahi.
  // Sirf jab abhi tak koi order hi na hua ho, tab section khali na rahe is liye naye products ("New in").
  const hasBest = bestSellers.length > 0;
  const cards = (hasBest ? bestSellers : list).slice(0, 3);

  return (
    <section className="bg-white" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{FONT_CSS}</style>
      <div
        ref={heroRef}
        className="relative flex w-full flex-col gap-8 overflow-hidden pb-8 text-white sm:gap-10 sm:pb-10"
        style={{ background: "#0a111c" }}
      >
        <HeroBackdrop image={HERO_IMAGE} />

        {/* ---- top: search + categories ---- */}
        <div className="relative z-20 px-4 pb-5 pt-5 sm:px-10 sm:pt-8 lg:px-14">
          <HeroTop />
        </div>

        {/* ---- bottom: headline (left) + best seller cards (right) ---- */}
        <div className="relative z-20 flex flex-col gap-8 px-4 sm:px-10 lg:flex-row lg:items-end lg:justify-between lg:px-14">
          <div className="max-w-2xl">
              <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                  Shop the best,
                  <br />
                  pay on delivery.
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
              {catText.charAt(0).toUpperCase() + catText.slice(1)} — pasand karein, cash on delivery ke saath seedha aap ke darwaze par.
            </p>
            <div className="mt-7">
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-neutral-900"
              >
                Shop collection <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {cards.length > 0 && (
            <div className="min-w-0 lg:shrink-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-white/70">
                {hasBest ? "Best sellers" : "New in"}
              </p>
              <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:overflow-visible">
                {cards.map((p, i) => (
                  <MiniCard key={p._id} product={p} i={i} tag={hasBest ? "Best seller" : "New"} />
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