import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Collection name zaroori hai"],
      trim: true,
      maxlength: [80, "Collection name 80 characters se zyada na ho"],
      unique: true,
    },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export default mongoose.model("Collection", collectionSchema);
