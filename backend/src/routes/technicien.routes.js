import { Router } from "express";
import {
  updateMyAvailability,
  updateMyPosition,
} from "../controllers/technicien.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import requireRole from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  updateAvailabilityValidator,
  updatePositionValidator,
} from "../validators/technicien.validator.js";

const router = Router();

router.use(authMiddleware, requireRole("TECHNICIEN"));
router.patch("/me/disponibilite", validate(updateAvailabilityValidator), updateMyAvailability);
router.patch("/me/position", validate(updatePositionValidator), updateMyPosition);

export default router;
