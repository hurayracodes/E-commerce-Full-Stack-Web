export const isOnSale = (product, now = Date.now()) => {
  const discount = Number(product?.discountPercentage) || 0;
  if (discount <= 0) return false;
  if (!product?.saleEndsAt) return true;
  const endsAt = new Date(product.saleEndsAt).getTime();
  return Number.isFinite(endsAt) && endsAt > now;
};

export const getSalePrice = (product, now = Date.now()) => {
  const price = Number(product?.price) || 0;
  if (!isOnSale(product, now)) return price;
  const discount = Number(product.discountPercentage);
  return Math.round((price * (100 - discount)) / 100);
};

export const discountLabel = (product) => `${Number(product?.discountPercentage) || 0}% OFF`;