import { Link } from "react-router-dom";
import { useContext } from "react";
import { ShopContext } from "../../context/ShopContext";
import { isOnSale } from "../../utils/pricing";

function SaleBanner() {
  const { products } = useContext(ShopContext);
  const dealCount = products.filter((product) => isOnSale(product)).length;

  if (!dealCount) return null;

  return (
    <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col items-start justify-between gap-5 rounded-[32px] bg-[#10140a] p-7 text-[#C5F24E] sm:flex-row sm:items-center sm:p-10">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em]">For a limited time</p>
          <h2 className="mt-2 text-3xl font-black sm:text-4xl">Sale is on — save on your favourites.</h2>
          <p className="mt-2 text-sm text-white/70">{dealCount} products currently on sale</p>
        </div>
        <Link
          to="/collection"
          className="shrink-0 rounded-full bg-[#C5F24E] px-6 py-3 text-sm font-black text-[#10140a]"
        >
          Explore deals
        </Link>
      </div>
    </section>
  );
}

export default SaleBanner;