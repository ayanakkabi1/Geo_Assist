import asyncHandler from "../utils/asyncHandler.js";
import statistiquesService from "../services/statistiques.service.js";

const getSectorStats = asyncHandler(async (req, res) => {
  const statistiques = await statistiquesService.getSectorStats(
    req.auth.userId,
    req.validatedQuery,
  );
  res.status(200).json({ success: true, statistiques });
});

export { getSectorStats };
