import mongoose from "mongoose";
import geoPointSchema from "./geo-point.schema.js";

const noteSchema = new mongoose.Schema(
  {
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    texte: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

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
    dateCloture: {
      type: Date,
    },
    historique: [
      {
        action: { type: String, required: true },
        statut: { type: String },
        auteur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        date: { type: Date, default: Date.now, required: true },
      },
    ],
    notes: [noteSchema],
  },
  { timestamps: true, collection: "interventions" },
);

interventionSchema.index({ location: "2dsphere" });

const Intervention = mongoose.model("Intervention", interventionSchema);

export default Intervention;
