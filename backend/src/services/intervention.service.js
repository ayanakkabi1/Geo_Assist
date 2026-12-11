import AppError from "../errors/AppError.js";
import interventionRepository from "../repositories/intervention.repository.js";
import sectorRepository from "../repositories/sector.repository.js";
import siteRepository from "../repositories/site.repository.js";

async function createClientIntervention(clientId, { titre, description, site: siteId }) {
  const site = await siteRepository.findById(siteId);
  if (!site) {
    throw new AppError("Site not found", 404, "NOT_FOUND");
  }
  if (String(site.client) !== String(clientId)) {
    throw new AppError("You do not own this site", 403, "FORBIDDEN");
  }

  const sectorId = site.secteur?._id ?? site.secteur;
  const sector = await sectorRepository.findActiveSectorById(sectorId);
  if (!sector) {
    throw new AppError(
      "Sector must exist and be active",
      400,
      "BAD_REQUEST",
      [{ field: "secteur", message: "Sector must exist and be active" }],
    );
  }

  return interventionRepository.create({
    titre,
    description,
    client: clientId,
    site: site._id,
    secteur: sector._id,
    location: site.location,
    statut: "A_PRENDRE_EN_CHARGE",
  });
}

function listClientInterventions(clientId, filters) {
  return interventionRepository.findByClient(clientId, filters);
}

async function getClientIntervention(clientId, interventionId) {
  const intervention = await interventionRepository.findById(interventionId);
  if (!intervention) {
    throw new AppError("Intervention not found", 404, "NOT_FOUND");
  }
  if (String(intervention.client) !== String(clientId)) {
    throw new AppError("You do not own this intervention", 403, "FORBIDDEN");
  }
  return intervention;
}

const interventionService = {
  createClientIntervention,
  listClientInterventions,
  getClientIntervention,
};

export default interventionService;
