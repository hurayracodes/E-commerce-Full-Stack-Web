import express from "express";
import mongoose from "mongoose";
import Collection from "../models/CollectionModel.js";
import { adminOnly, protect } from "../Middleware/AuthMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", async (req, res) => {
  try {
    const collections = await Collection.find().sort({ createdAt: -1 });
    res.json(collections);
  } catch (error) {
    console.error("Collections load error", error);
    res.status(500).json({ error: "Collections load nahi ho sake" });
  }
});

router.post("/", async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) return res.status(400).json({ error: "Collection name zaroori hai" });

    const collection = await Collection.create({ name });
    res.status(201).json(collection);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: "Is naam ki collection pehle se maujood hai" });
    }
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ error: error.message });
    }
    console.error("Collection create error", error);
    res.status(500).json({ error: "Collection create nahi ho saki" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Galat collection id" });
    }

    const collection = await Collection.findByIdAndDelete(req.params.id);
    if (!collection) return res.status(404).json({ error: "Collection nahi mili" });
    res.json({ message: "Collection delete ho gayi" });
  } catch (error) {
    console.error("Collection delete error", error);
    res.status(500).json({ error: "Collection delete nahi ho saki" });
  }
});

export default router;
