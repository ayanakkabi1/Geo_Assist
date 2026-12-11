import mongoose from "mongoose";
import geoPointSchema from "./geo-point.schema.js";

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["CLIENT", "TECHNICIEN"],
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
    assignmentLock: {
      type: Boolean,
      default: false,
    },
    lastPosition: {
      type: geoPointSchema,
    },
    positionUpdatedAt: {
      type: Date,
    },
  },
  { timestamps: true, collection: "users" },
);

userSchema.index({ lastPosition: "2dsphere" });

const User = mongoose.model("User", userSchema);

export default User;
