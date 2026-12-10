import { Router } from "express";
import { getMe, login } from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", login);
router.get("/me", authMiddleware, getMe);

export default router;