import { Router } from "express";
import { getSectors } from "../controllers/secteur.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, getSectors);

export default router;
