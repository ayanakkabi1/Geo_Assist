import { Router } from "express";
import {
  createMyIntervention,
  getMyIntervention,
  getMyInterventions,
  getNearbyInterventions,
  takeIntervention,
  updateInterventionStatus,
  addInterventionNote,
} from "../controllers/intervention.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import requireRole from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import createInterventionValidator from "../validators/intervention.validator.js";
import {
  listInterventionQueryValidator,
  nearbyInterventionQueryValidator,
  updateInterventionStatusValidator,
  addInterventionNoteValidator,
} from "../validators/intervention.validator.js";
import validateQuery from "../middlewares/validate-query.middleware.js";

const router = Router();

router.get(
  "/proches",
  authMiddleware,
  requireRole("TECHNICIEN"),
  validateQuery(nearbyInterventionQueryValidator),
  getNearbyInterventions,
);

router.patch(
  "/:id/prise-en-charge",
  authMiddleware,
  requireRole("TECHNICIEN"),
  validateQuery(nearbyInterventionQueryValidator),
  takeIntervention,
);

router.patch(
  "/:id/statut",
  authMiddleware,
  requireRole("TECHNICIEN"),
  validate(updateInterventionStatusValidator),
  updateInterventionStatus,
);

router.post(
  "/:id/notes",
  authMiddleware,
  validate(addInterventionNoteValidator),
  addInterventionNote,
);

router.get(
  "/",
  authMiddleware,
  validateQuery(listInterventionQueryValidator),
  getMyInterventions,
);

router.get(
  "/:id",
  authMiddleware,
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
