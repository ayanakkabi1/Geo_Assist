import mongoose from "mongoose";
import geoPointSchema from "./geo-point.schema.js";

const siteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    adresse: {
      type: String,
      required: true,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sector",
      required: true,
    },
    location: {
      type: geoPointSchema,
      required: true,
    },
  },
  { timestamps: true, collection: "sites" },
);

siteSchema.index({ location: "2dsphere" });

const Site = mongoose.model("Site", siteSchema);

export default Site;
