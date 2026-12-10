import sectorRepository from "../repositories/sector.repository.js";

function listSectors() {
  return sectorRepository.findSectors();
}

function listActiveSectors() {
  return sectorRepository.findActiveSectors();
}

const secteurService = { listSectors, listActiveSectors };

export default secteurService;