import asyncHandler from "../utils/asyncHandler.js";
import interventionService from "../services/intervention.service.js";

const createMyIntervention = asyncHandler(async (req, res) => {
  const intervention = await interventionService.createClientIntervention(
    req.auth.userId,
    req.validatedBody,
  );
  res.status(201).json({ success: true, intervention });
});

export { createMyIntervention };
