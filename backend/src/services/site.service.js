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


async function updateClientSite(clientId, siteId, updates) {
  const site = await siteRepository.findById(siteId);
  if (!site) {
    throw new AppError("Site not found", 404, "NOT_FOUND");
  }
  if (String(site.client) !== String(clientId)) {
    throw new AppError("You do not own this site", 403, "FORBIDDEN");
  }

  const changesLocation = updates.location !== undefined;
  const changesSector = updates.secteur !== undefined;
  if ((changesLocation || changesSector) && await siteRepository.hasInterventions(siteId)) {
    throw new AppError(
      "The site location and sector cannot be changed after the first report",
      409,
      "SITE_REPORTED",
    );
  }

  const persistedUpdates = { ...updates };
  if (changesSector) {
    const sector = await sectorRepository.findActiveSectorById(updates.secteur);
    if (!sector) {
      throw new AppError(
        "Sector must exist and be active",
        400,
        "BAD_REQUEST",
        [{ field: "secteur", message: "Sector must exist and be active" }],
      );
    }
    persistedUpdates.secteur = sector._id;
  }

  return siteRepository.updateById(siteId, persistedUpdates);
}

const siteService = { listClientSites, createClientSite, updateClientSite };

export default siteService;
