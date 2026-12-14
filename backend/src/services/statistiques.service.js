import interventionRepository from "../repositories/intervention.repository.js";

function getSectorStats(clientId, { dateDebut, dateFin }) {
  return interventionRepository.getStatsBySector(clientId, dateDebut, dateFin);
}

const statistiquesService = { getSectorStats };

export default statistiquesService;
