import { Router } from "express";
import { createMySite, getMySites } from "../controllers/site.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import requireRole from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import createSiteValidator from "../validators/site.validator.js";

const router = Router();

router.use(authMiddleware, requireRole("CLIENT"));
router.get("/", getMySites);
router.post("/", validate(createSiteValidator), createMySite);

export default router;
