import { Router } from "express";
import { createMyIntervention } from "../controllers/intervention.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import requireRole from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import createInterventionValidator from "../validators/intervention.validator.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  requireRole("CLIENT"),
  validate(createInterventionValidator),
  createMyIntervention,
);

export default router;
