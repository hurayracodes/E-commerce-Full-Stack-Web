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

export const activeSaleName = (products = [], now = Date.now()) => {
  const counts = new Map();
  for (const product of products) {
    if (!isOnSale(product, now)) continue;
    const name = String(product?.saleName || "").trim();
    if (name) counts.set(name, (counts.get(name) || 0) + 1);
  }

  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "";
};