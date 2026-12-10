import { Router } from "express";
import { getMySites } from "../controllers/site.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import clientMiddleware from "../middlewares/client.middleware.js";

const router = Router();

router.use(authMiddleware, clientMiddleware);
router.get("/", getMySites);

export default router;
