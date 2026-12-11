import asyncHandler from "../utils/asyncHandler.js";
import interventionService from "../services/intervention.service.js";

const getMyInterventions = asyncHandler(async (req, res) => {
  const interventions = await interventionService.listClientInterventions(
    req.auth.userId,
    req.validatedQuery,
  );
  res.status(200).json({ success: true, interventions });
});

const createMyIntervention = asyncHandler(async (req, res) => {
  const intervention = await interventionService.createClientIntervention(
    req.auth.userId,
    req.validatedBody,
  );
  res.status(201).json({ success: true, intervention });
});

const getMyIntervention = asyncHandler(async (req, res) => {
  const intervention = await interventionService.getClientIntervention(
    req.auth.userId,
    req.params.id,
  );
  res.status(200).json({ success: true, intervention });
});

const getNearbyInterventions = asyncHandler(async (req, res) => {
  const interventions = await interventionService.listNearbyInterventions(
    req.auth.userId,
    req.validatedQuery.rayon,
  );
  res.status(200).json({ success: true, interventions });
});

export { createMyIntervention, getMyIntervention, getMyInterventions, getNearbyInterventions };
