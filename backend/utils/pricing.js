// backend/utils/pricing.js
// Sale price ka hisaab SIRF yahin hota hai. Coupon aur Order ki routes yahi function istemal karti hain,
// taake har jagah ek hi price bane.
// Product ke fields: price (asli), discountPercentage (0-90), saleEndsAt (tareekh, optional)

// Sale abhi chal rahi hai? (discount ho aur sale ki akhri tareekh na guzri ho)
export const isOnSale = (product, now = new Date()) => {
  const pct = Number(product?.discountPercentage) || 0;
  if (pct <= 0) return false;
  if (product?.saleEndsAt && new Date(product.saleEndsAt) < now) return false;
  return true;
};

// Customer ko asal mein kitni price lagegi (poore rupees mein)
export const getEffectivePrice = (product, now = new Date()) => {
  const price = Number(product?.price) || 0;
  if (!isOnSale(product, now)) return price;
  const pct = Number(product.discountPercentage);
  return Math.round((price * (100 - pct)) / 100);
};