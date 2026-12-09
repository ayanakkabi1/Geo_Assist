import mongoose from "mongoose";

const sectorSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    libelle: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, collection: "secteurs" },
);

const Sector = mongoose.model("Sector", sectorSchema);

export default Sector;
