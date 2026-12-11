import asyncHandler from "../utils/asyncHandler.js";
import interventionService from "../services/intervention.service.js";

const getMyInterventions = asyncHandler(async (req, res) => {
  const interventions = await interventionService.listMyInterventions(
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
  const intervention = await interventionService.getMyIntervention(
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

const takeIntervention = asyncHandler(async (req, res) => {
  const intervention = await interventionService.takeIntervention(
    req.auth.userId,
    req.params.id,
    req.validatedQuery.rayon,
  );
  res.status(200).json({ success: true, intervention });
});

const updateInterventionStatus = asyncHandler(async (req, res) => {
  const intervention = await interventionService.updateInterventionStatus(
    req.auth.userId,
    req.params.id,
    req.validatedBody.statut,
  );
  res.status(200).json({ success: true, intervention });
});

const addInterventionNote = asyncHandler(async (req, res) => {
  const intervention = await interventionService.addInterventionNote(
    req.auth.userId,
    req.params.id,
    req.validatedBody.texte,
  );
  res.status(201).json({ success: true, intervention });
});

export {
  createMyIntervention,
  getMyIntervention,
  getMyInterventions,
  getNearbyInterventions,
  takeIntervention,
  updateInterventionStatus,
  addInterventionNote,
};
