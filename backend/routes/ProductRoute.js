import express from "express";
import Product from "../models/ProductModel.js";
import Order from "../models/OrderModel.js";
import upload from "../Middleware/upload.js";
import { removeCloud } from "../Middleware/cloudinaryDelete.js";
import { protect, adminOnly } from "../Middleware/AuthMiddleware.js";
import { PRODUCT_CATEGORIES } from "../utils/categories.js";

const router = express.Router();
const categoryError = `Category must be one of: ${PRODUCT_CATEGORIES.join(", ")}`;

// Parse sizes from FormData
// Discount % : khali = 0, warna 0-90 ke beech poora number
const parseDiscount = (v) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, 90);
};

// Sale ki akhri tareekh: khali = koi akhri tareekh nahi. "2026-12-31" ho to us din ke aakhir tak (Pakistan time)
const parseSaleEnd = (v) => {
  if (v === undefined || v === null || v === "" || v === "null") return null;
  const raw = String(v);
  const d = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T23:59:59.999+05:00`) : new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
};

// Sale ka naam (jaise "Eid Sale"): max 40 harf
const parseSaleName = (v) => String(v ?? "").trim().slice(0, 40);

const parseSizes = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.map(String);
  }

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map(String);
    }
  } catch {
    // Comma-separated format
  }

  return String(value)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

// Image URLs (Cloudinary upload middleware file.path mein https URL rakhta hai)
const filePaths = (files = []) => files.map((file) => file.path);

// Cloudinary se purani images delete (purani local "/uploads/..." paths ko chhor deta hai)
const removeFiles = (urls = []) => removeCloud(urls);

// CREATE PRODUCT (Admin only)
router.post(
  "/",
  protect,
  adminOnly,
  upload.array("images", 6),
  async (req, res) => {
    try {
      const {
        title,
        desc,
        category,
        price,
        condition,
        stock,
        sizes,
        discountPercentage,
        saleEndsAt,
        saleName,
      } = req.body;

      if (!PRODUCT_CATEGORIES.includes(category)) {
        removeFiles(filePaths(req.files));
        return res.status(400).json({ error: categoryError });
      }

      const images = filePaths(req.files);

      const product = new Product({
        title,
        desc,
        category,
        price,
        condition,
        stock,
        sizes: parseSizes(sizes),
        discountPercentage: parseDiscount(discountPercentage),
        saleEndsAt: parseSaleEnd(saleEndsAt),
        saleName: parseSaleName(saleName),
        images,
        img: images.slice(0, 1), // model mein img [String] hai
      });

      await product.save();

      res.status(201).json(product);
    } catch (error) {
      removeFiles(filePaths(req.files));

      res.status(400).json({ error: error.message });
    }
  }
);

// GET ALL PRODUCTS (Public)
router.get("/", async (req, res) => {
  try {
    if (req.query.category && !PRODUCT_CATEGORIES.includes(req.query.category)) {
      return res.status(400).json({ error: categoryError });
    }

    const filter = req.query.category
      ? { category: req.query.category }
      : {};

    const products = await Product.find(filter).sort({
      createdAt: -1,
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// BEST SELLERS (Public): jin products ke sab se zyada piece bike (cancelled orders nahi gine jate)
// /:id se PEHLE hona zaroori hai, warna "best-sellers" ko id samjha jata hai.
router.get("/best-sellers", async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 20);

    const top = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.product", sold: { $sum: "$items.qty" } } },
      { $sort: { sold: -1 } },
      { $limit: limit * 2 }, // kuch products delete ho chuke ho sakte hain
    ]);

    const found = await Product.find({ _id: { $in: top.map((t) => t._id) } });
    const byId = new Map(found.map((p) => [String(p._id), p]));
    const out = top
      .filter((t) => byId.has(String(t._id)))
      .slice(0, limit)
      .map((t) => ({ ...byId.get(String(t._id)).toObject(), sold: t.sold }));

    res.json(out);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET SINGLE PRODUCT (Public)
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        error: "Product nahi mila",
      });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// UPDATE PRODUCT (Admin only)
router.put(
  "/:id",
  protect,
  adminOnly,
  upload.array("images", 6),
  async (req, res) => {
    try {
      const {
        title,
        desc,
        category,
        price,
        condition,
        stock,
        sizes,
        discountPercentage,
        saleEndsAt,
        saleName,
      } = req.body;

      if (category !== undefined && !PRODUCT_CATEGORIES.includes(category)) {
        removeFiles(filePaths(req.files));
        return res.status(400).json({ error: categoryError });
      }

      const update = {
        title,
        desc,
        category,
        price,
        condition,
        stock,
      };

      if (sizes !== undefined) {
        update.sizes = parseSizes(sizes);
      }
      if (discountPercentage !== undefined) {
        update.discountPercentage = parseDiscount(discountPercentage);
      }
      if (saleName !== undefined) {
        update.saleName = parseSaleName(saleName);
      }
      if (saleEndsAt !== undefined) {
        update.saleEndsAt = parseSaleEnd(saleEndsAt);
      }

      const old = await Product.findById(req.params.id);

      if (!old) {
        removeFiles(filePaths(req.files));

        return res.status(404).json({
          error: "Product nahi mila",
        });
      }

      // Replace old images if new images are uploaded
      if (req.files?.length) {
        update.images = filePaths(req.files);
        update.img = update.images.slice(0, 1);

        removeFiles(
          old.images?.length
            ? old.images
            : old.img
              ? [old.img]
              : []
        );
      }

      const product = await Product.findByIdAndUpdate(
        req.params.id,
        update,
        {
          new: true,
          runValidators: true,
        }
      );

      res.json(product);
    } catch (error) {
      removeFiles(filePaths(req.files));

      res.status(400).json({ error: error.message });
    }
  }
);

// DELETE PRODUCT (Admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        error: "Product nahi mila",
      });
    }

    removeFiles(
      product.images?.length
        ? product.images
        : product.img
          ? [product.img]
          : []
    );

    res.json({
      message: "Product delete ho gaya",
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;