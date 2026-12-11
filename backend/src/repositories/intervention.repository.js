
import Intervention from "../models/intervention.model.js";

function create(interventionData) {
  return Intervention.create(interventionData);
}

function findByClient(clientId, filters = {}) {
  const query = { client: clientId };
  if (filters.statut) query.statut = filters.statut;
  if (filters.secteur) query.secteur = filters.secteur;

  return Intervention.find(query)
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle isActive")
    .sort({ createdAt: -1 });
}

function findById(interventionId) {
  return Intervention.findById(interventionId)
    .populate("site", "nom adresse location")
    .populate("secteur", "code libelle isActive")
    .populate("technicien", "nom email");
}

const interventionRepository = { create, findByClient, findById };

export default interventionRepository;
