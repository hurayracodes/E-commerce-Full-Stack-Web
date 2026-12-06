// src/utils/pricing.js  (NAYI file)
// Backend ke utils/pricing.js jaisa HI formula. Sirf dikhane ke liye; asli price server banata hai.

export const isOnSale = (product, now = new Date()) => {
  const pct = Number(product?.discountPercentage) || 0;
  if (pct <= 0) return false;
  if (product?.saleEndsAt && new Date(product.saleEndsAt) < now) return false;
  return true;
};

export const getEffectivePrice = (product, now = new Date()) => {
  const price = Number(product?.price) || 0;
  if (!isOnSale(product, now)) return price;
  const pct = Number(product.discountPercentage);
  return Math.round((price * (100 - pct)) / 100);
};

export const discountLabel = (product) => `-${Math.round(Number(product?.discountPercentage) || 0)}%`;

// Chalti hui sales mein sab se zyada products ka naam (jaise "Eid Sale"); naam na ho to ""
export const activeSaleName = (products = []) => {
  const count = {};
  for (const p of products) {
    if (!isOnSale(p)) continue;
    const n = String(p.saleName || "").trim();
    if (n) count[n] = (count[n] || 0) + 1;
  }
  return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
};