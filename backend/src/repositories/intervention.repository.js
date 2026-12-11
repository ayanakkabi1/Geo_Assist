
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

function findNearby(position, rayonKm) {
  return Intervention.aggregate([
    {
      $geoNear: {
        near: position,
        key: "location",
        distanceField: "distanceMetres",
        maxDistance: rayonKm * 1000,
        spherical: true,
        query: { statut: "A_PRENDRE_EN_CHARGE" },
      },
    },
    { $limit: 5 },
  ]);
}

const interventionRepository = { create, findByClient, findById, findNearby };

export default interventionRepository;
