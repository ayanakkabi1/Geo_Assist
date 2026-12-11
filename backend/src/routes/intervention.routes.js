import { Router } from "express";
import { createMyIntervention, getMyIntervention, getMyInterventions, getNearbyInterventions } from "../controllers/intervention.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import requireRole from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import createInterventionValidator from "../validators/intervention.validator.js";
import { listInterventionQueryValidator, nearbyInterventionQueryValidator } from "../validators/intervention.validator.js";
import validateQuery from "../middlewares/validate-query.middleware.js";

const router = Router();

router.get(
  "/proches",
  authMiddleware,
  requireRole("TECHNICIEN"),
  validateQuery(nearbyInterventionQueryValidator),
  getNearbyInterventions,
);

router.get(
  "/",
  authMiddleware,
  requireRole("CLIENT"),
  validateQuery(listInterventionQueryValidator),
  getMyInterventions,
);

router.get(
  "/:id",
  authMiddleware,
  requireRole("CLIENT"),
  getMyIntervention,
);

router.post(
  "/",
  authMiddleware,
  requireRole("CLIENT"),
  validate(createInterventionValidator),
  createMyIntervention,
);

export default router;
