import express from "express";
import mongoose from "mongoose";
import Coupon from "../models/CouponModel.js";
import Product from "../models/ProductModel.js";
import { protect, adminOnly } from "../Middleware/AuthMiddleware.js";
import { getEffectivePrice } from "../utils/pricing.js";

const router = express.Router();

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const normCode = (v) => String(v ?? "").trim().toUpperCase();

// Mongoose ValidationError ka pehla saaf message, warna error ka apna message
const errText = (err) => {
  if (err?.name === "ValidationError") {
    const first = Object.values(err.errors || {})[0];
    if (first?.message) return first.message;
  }
  return err?.message || "Kuch ghalat ho gaya";
};

// usedBy (user ids ki lambi list) admin ko bhejne ki zarurat nahi
const publicCoupon = (c) => {
  const o = c.toObject();
  delete o.usedBy;
  return o;
};

// Body se coupon ki fields nikal kar saaf karo. Ghalat input ho to { error } wapas.
// code, usedCount aur usedBy yahan se kabhi set nahi hote.
const parseFields = (b = {}) => {
  const f = {};

  if (b.type !== undefined) {
    if (!["percent", "fixed"].includes(b.type)) return { error: "Type 'percent' ya 'fixed' honi chahiye" };
    f.type = b.type;
  }

  // value zaroori hai (khali ho to model khud error dega)
  if (b.value !== undefined && b.value !== "") {
    const n = Number(b.value);
    if (!Number.isFinite(n) || n < 0) return { error: "Value sahi number honi chahiye" };
    f.value = n;
  }

  // optional numbers: khali chhodein to 0 (= koi hadd nahi)
  for (const key of ["maxDiscount", "minOrder", "maxUses", "perUserLimit"]) {
    if (b[key] === undefined) continue;
    const n = b[key] === "" || b[key] === null ? 0 : Number(b[key]);
    if (!Number.isFinite(n) || n < 0) return { error: `"${key}" sahi number honi chahiye` };
    f[key] = n;
  }

  if (b.expiresAt !== undefined) {
    if (b.expiresAt === null || b.expiresAt === "") {
      f.expiresAt = null; // kabhi expire nahi
    } else {
      // "2026-12-31" (date picker) ho to us din ke aakhir tak chalay (Pakistan time)
      const raw = String(b.expiresAt);
      const d = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T23:59:59.999+05:00`) : new Date(raw);
      if (Number.isNaN(d.getTime())) return { error: "Expiry ki tareekh sahi nahi" };
      f.expiresAt = d;
    }
  }

  if (b.active !== undefined) f.active = b.active === true || b.active === "true";

  return { fields: f };
};

// Cart ke items se subtotal SERVER par nikalo (client ki bheji hui price par bharosa nahi)
const cartSubtotal = async (rawItems) => {
  if (!Array.isArray(rawItems) || !rawItems.length || rawItems.length > 50)
    return { error: "Cart khali hai" };

  const qtyById = new Map();
  for (const r of rawItems) {
    const id = String(r?.productId ?? "");
    const qty = Number(r?.qty);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(qty) || qty < 1 || qty > 99)
      return { error: "Cart mein galat item hai" };
    qtyById.set(id, (qtyById.get(id) || 0) + qty);
  }

  const products = await Product.find({ _id: { $in: [...qtyById.keys()] } }).select(
    "price discountPercentage saleEndsAt"
  );
  if (products.length !== qtyById.size) return { error: "Cart ka koi product ab available nahi hai" };

  // sale chal rahi ho to sale wali price (utils/pricing.js), warna asli price
  const subtotal = products.reduce(
    (sum, p) => sum + getEffectivePrice(p) * qtyById.get(String(p._id)),
    0
  );
  return { subtotal };
};

// Coupon ke andaze se bachao: ek user ek minute mein 10 se zyada koshish nahi kar sakta
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 10;
const attempts = new Map(); // userId -> [waqt, waqt, ...]

const tooManyAttempts = (userId) => {
  const now = Date.now();
  const recent = (attempts.get(userId) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(userId, recent);
    return true;
  }
  recent.push(now);
  attempts.set(userId, recent);
  return false;
};

setInterval(() => {
  const now = Date.now();
  for (const [id, times] of attempts) {
    if (!times.some((t) => now - t < WINDOW_MS)) attempts.delete(id);
  }
}, WINDOW_MS).unref(); // server band hone mein rukawat nahi

/* ------------------------------------------------------------------ */
/*  USER: cart par coupon check  ->  POST /api/coupons/validate         */
/*  body: { code, items: [{ productId, qty }] }                         */
/*  Sirf dikhata hai ke kitna discount banega. Coupon "use" tab hota    */
/*  hai jab order place ho (OrderRoutes), yahan nahi.                   */
/* ------------------------------------------------------------------ */
router.post("/validate", protect, async (req, res) => {
  try {
    if (tooManyAttempts(String(req.user._id)))
      return res.status(429).json({ error: "Bohat zyada koshishein, thori der baad try karein" });

    const code = normCode(req.body.code);
    if (!code) return res.status(400).json({ error: "Coupon code likhein" });

    const cart = await cartSubtotal(req.body.items);
    if (cart.error) return res.status(400).json({ error: cart.error });

    const coupon = await Coupon.findOne({ code });
    if (!coupon) return res.status(404).json({ error: "Ye coupon code sahi nahi hai" });

    const problem = coupon.validateFor(req.user._id, cart.subtotal);
    if (problem) return res.status(400).json({ error: problem });

    const discount = coupon.getDiscount(cart.subtotal);
    res.json({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      subtotal: cart.subtotal,
      discount,
      subtotalAfter: cart.subtotal - discount,
    });
  } catch (error) {
    console.error("Coupon validate error", error);
    res.status(500).json({ error: "Coupon check nahi ho saka" });
  }
});

/* ------------------------------------------------------------------ */
/*  ADMIN                                                              */
/* ------------------------------------------------------------------ */

/* Saare coupons -> GET /api/coupons */
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const coupons = await Coupon.find().select("-usedBy").sort({ createdAt: -1 });
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* Naya coupon -> POST /api/coupons */
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { fields, error } = parseFields(req.body);
    if (error) return res.status(400).json({ error });

    const coupon = new Coupon({ ...fields, code: normCode(req.body.code) });
    await coupon.save();
    res.status(201).json(publicCoupon(coupon));
  } catch (err) {
    if (err?.code === 11000)
      return res.status(409).json({ error: "Is code ka coupon pehle se maujood hai" });
    res.status(400).json({ error: errText(err) });
  }
});

/* Coupon badlo (band/chalu, expiry, limit...) -> PATCH /api/coupons/:id */
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: "Galat coupon id" });

    const { fields, error } = parseFields(req.body);
    if (error) return res.status(400).json({ error });

    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ error: "Coupon nahi mila" });

    // findByIdAndUpdate nahi: model ka "percent 90% se zyada nahi" wala check
    // save() par hi theek chalta hai
    coupon.set(fields);
    await coupon.save();
    res.json(publicCoupon(coupon));
  } catch (err) {
    res.status(400).json({ error: errText(err) });
  }
});

/* Coupon hatao -> DELETE /api/coupons/:id */
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: "Galat coupon id" });

    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ error: "Coupon nahi mila" });

    res.json({ message: "Coupon delete ho gaya" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;