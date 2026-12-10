import AppError from "../errors/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import secteurService from "../services/Secteur.services.js";

async function getSectorsHandler(req, res) {
  const { actifs } = req.query;
  if (actifs !== undefined && actifs !== "true" && actifs !== "false") {
    throw new AppError(
      "Query parameter 'actifs' must be true or false",
      400,
      "BAD_REQUEST",
    );
  }

  const secteurs =
    actifs === "true"
      ? await secteurService.listActiveSectors()
      : await secteurService.listSectors();

  res.status(200).json({ success: true, secteurs });
}
m
const handleGetSectors = asyncHandler(getSectorsHandler);

function getSectors(req, res, next) {
  return handleGetSectors(req, res, next);
}

export { getSectors };
