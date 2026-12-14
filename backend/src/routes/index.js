import { Router } from "express";
import authRoutes from "./auth.routes.js";
import secteurRoutes from "./secteur.routes.js";
import siteRoutes from "./site.routes.js";
import interventionRoutes from "./intervention.routes.js";
import technicienRoutes from "./technicien.routes.js";
import statistiquesRoutes from "./statistiques.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/secteurs", secteurRoutes);
router.use("/sites", siteRoutes);
router.use("/interventions", interventionRoutes);
router.use("/techniciens", technicienRoutes);
router.use("/statistiques", statistiquesRoutes);

router.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        service: "GeoAssist API",
        timestamp: new Date().toISOString(),
    });
});
export default router;
