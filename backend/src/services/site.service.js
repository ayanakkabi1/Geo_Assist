import AppError from "../errors/AppError.js";
import sectorRepository from "../repositories/sector.repository.js";
import siteRepository from "../repositories/site.repository.js";

function listClientSites(clientId) {
  return siteRepository.findByClient(clientId);
}

async function createClientSite(clientId, validatedSite) {
  const { nom, adresse, secteur: secteurId, location } = validatedSite;
  const sector = await sectorRepository.findActiveSectorById(secteurId);
  if (!sector) {
    throw new AppError(
      "Sector must exist and be active",
      400,
      "BAD_REQUEST",
      [{ field: "secteur", message: "Sector must exist and be active" }],
    );
  }

  return siteRepository.create({
    nom,
    adresse,
    client: clientId,
    secteur: sector._id,
    location,
  });
}

const siteService = { listClientSites, createClientSite };

export default siteService;
