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

const interventionService = { createClientIntervention };

export default interventionService;
