import { getSalePrice, isOnSale } from "../../utils/pricing";

function PriceTag({ product, className = "", oldClassName = "" }) {
  const onSale = isOnSale(product);

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-2 ${className}`}>
      <span className={onSale ? "text-red-600" : ""}>
        Rs. {getSalePrice(product).toLocaleString("en-PK")}
      </span>
      {onSale && (
        <span className={`font-medium text-neutral-400 line-through ${oldClassName}`}>
          Rs. {Number(product.price).toLocaleString("en-PK")}
        </span>
      )}
    </span>
  );
}

export default PriceTag;