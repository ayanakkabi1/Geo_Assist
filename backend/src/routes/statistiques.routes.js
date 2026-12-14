import { Router } from "express";
import { getSectorStats } from "../controllers/statistiques.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import requireRole from "../middlewares/role.middleware.js";
import validateQuery from "../middlewares/validate-query.middleware.js";
import statistiquesQueryValidator from "../validators/statistiques.validator.js";

const router = Router();

router.get(
  "/secteurs",
  authMiddleware,
  requireRole("CLIENT"),
  validateQuery(statistiquesQueryValidator),
  getSectorStats,
);

export default router;
