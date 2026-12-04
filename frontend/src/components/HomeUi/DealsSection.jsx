import { Link } from "react-router-dom";
import { useContext } from "react";
import { ShopContext } from "../../context/ShopContext";
import { getProductImages, imgSrc } from "../../utils/Helpers";
import PriceTag from "./PriceTag";
import { discountLabel, isOnSale } from "../../utils/pricing";

function DealsSection() {
  const { products } = useContext(ShopContext);
  const deals = products.filter((product) => isOnSale(product)).slice(0, 4);

  if (!deals.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-red-600">Limited-time offers</p>
          <h2 className="mt-1 text-3xl font-black">Deals you don’t want to miss</h2>
        </div>
        <Link to="/collection" className="text-sm font-bold underline underline-offset-4">
          Shop all
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {deals.map((product) => {
          const image = getProductImages(product)[0];
          return (
          <Link
            key={product._id}
            to={`/product/${product._id}`}
            className="overflow-hidden rounded-3xl border border-neutral-200 bg-white transition-shadow hover:shadow-lg"
          >
            <div className="relative aspect-[4/3] bg-neutral-100">
              {image && (
                <img
                  src={imgSrc(image)}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              )}
              <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-black text-white">
                {discountLabel(product)}
              </span>
            </div>
            <div className="p-4">
              <h3 className="line-clamp-1 font-extrabold">{product.title}</h3>
              <PriceTag product={product} className="mt-2 text-lg font-black" oldClassName="text-sm" />
            </div>
          </Link>
          );
        })}
      </div>
    </section>
  );
}

export default DealsSection;