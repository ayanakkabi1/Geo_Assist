import siteRepository from "../repositories/site.repository.js";

function listClientSites(clientId) {
  return siteRepository.findByClient(clientId);
}

const siteService = { listClientSites };

export default siteService;
