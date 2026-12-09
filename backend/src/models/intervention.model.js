import mongoose from "mongoose";
import geoPointSchema from "./geo-point.schema.js";

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sector",
      required: true,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    location: {
      type: geoPointSchema,
      required: true,
    },
    statut: {
      type: String,
      enum: ["A_PRENDRE_EN_CHARGE", "AFFECTEE", "EN_COURS", "TERMINEE"],
      default: "A_PRENDRE_EN_CHARGE",
      required: true,
    },
    closedAt: {
      type: Date,
    },
  },
  { timestamps: true, collection: "interventions" },
);

interventionSchema.index({ location: "2dsphere" });

const Intervention = mongoose.model("Intervention", interventionSchema);

export default Intervention;
