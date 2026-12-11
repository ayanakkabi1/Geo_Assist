import mongoose from "mongoose";
import Intervention from "../models/intervention.model.js";

function create(interventionData) {
  return Intervention.create({
    ...interventionData,
    historique: [{
      action: "CREATION",
      statut: "A_PRENDRE_EN_CHARGE",
      auteur: interventionData.client,
      date: new Date(),
    }],
  });
}

function existsBySite(siteId) {
  return Intervention.exists({ site: siteId });
}

function findSiteIdsByClient(clientId) {
  return Intervention.distinct("site", { client: clientId });
}

function findByClient(clientId, filters = {}) {
  const query = { client: clientId };
  if (filters.statut) query.statut = filters.statut;
  if (filters.secteur) query.secteur = filters.secteur;

  return Intervention.find(query)
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle isActive")
    .sort({ createdAt: -1 })
    .lean();
}

function findByTechnician(technicianId, filters = {}) {
  const query = { technicien: technicianId };
  if (filters.statut) query.statut = filters.statut;
  if (filters.secteur) query.secteur = filters.secteur;

  return Intervention.find(query)
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle isActive")
    .sort({ createdAt: -1 })
    .lean();
}

function findById(interventionId) {
  return Intervention.findById(interventionId)
    .populate("site", "nom adresse location")
    .populate("secteur", "code libelle isActive")
    .populate("technicien", "nom email")
    .populate("notes.auteur", "nom email")
    .populate("historique.auteur", "nom email")
    .lean();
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
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "siteInfo",
      },
    },
    { $unwind: "$siteInfo" },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteurInfo",
      },
    },
    { $unwind: "$secteurInfo" },
    {
      $project: {
        _id: 1,
        titre: 1,
        site: "$siteInfo.nom",
        secteur: { $ifNull: ["$secteurInfo.libelle", "$secteurInfo.code"] },
        distanceKm: {
          $round: [{ $divide: ["$distanceMetres", 1000] }, 2],
        },
      },
    },
  ]);
}

async function assignIfNearby(interventionId, technicianId, position, rayonKm) {
  const objectId = new mongoose.Types.ObjectId(interventionId);
  const nearby = await Intervention.aggregate([
    {
      $geoNear: {
        near: position,
        key: "location",
        distanceField: "distanceMetres",
        maxDistance: rayonKm * 1000,
        spherical: true,
        query: { _id: objectId, statut: "A_PRENDRE_EN_CHARGE" },
      },
    },
    { $limit: 1 },
  ]);

  if (nearby.length === 0) return null;

  return Intervention.findOneAndUpdate(
    { _id: objectId, statut: "A_PRENDRE_EN_CHARGE" },
    {
      $set: { statut: "AFFECTEE", technicien: technicianId },
      $push: {
        historique: {
          action: "PRISE_EN_CHARGE",
          statut: "AFFECTEE",
          auteur: technicianId,
          date: new Date(),
        },
      },
    },
    { new: true, runValidators: true },
  )
    .populate("site", "nom adresse location")
    .populate("secteur", "code libelle isActive")
    .populate("technicien", "nom email")
    .lean();
}

function hasActiveMission(technicianId) {
  return Intervention.exists({
    technicien: technicianId,
    statut: { $in: ["AFFECTEE", "EN_COURS"] },
  });
}

function updateStatus(interventionId, technicianId, expectedCurrentStatut, nextStatut) {
  const now = new Date();
  const update = {
    $set: { statut: nextStatut },
    $push: {
      historique: {
        action: nextStatut,
        statut: nextStatut,
        auteur: technicianId,
        date: now,
      },
    },
  };

  if (nextStatut === "TERMINEE") {
    update.$set.dateCloture = now;
  }

  return Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      technicien: technicianId,
      statut: expectedCurrentStatut,
    },
    update,
    { new: true, runValidators: true },
  ).lean();
}

function addNote(interventionId, noteEntry) {
  return Intervention.findOneAndUpdate(
    { _id: interventionId, statut: { $ne: "TERMINEE" } },
    { $push: { notes: noteEntry } },
    { new: true, runValidators: true },
  ).lean();
}

function getStatsBySector(clientId, dateDebut, dateFin) {
  const createdAt = {};
  if (dateDebut) createdAt.$gte = dateDebut;
  if (dateFin) createdAt.$lte = dateFin;
  const match = { client: new mongoose.Types.ObjectId(clientId) };
  if (Object.keys(createdAt).length > 0) match.createdAt = createdAt;

  return Intervention.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$secteur",
        totalInterventions: { $sum: 1 },
        interventionsTerminees: {
          $sum: { $cond: [{ $eq: ["$statut", "TERMINEE"] }, 1, 0] },
        },
        delaiMoyenMinutes: {
          $avg: {
            $cond: [
              { $eq: ["$statut", "TERMINEE"] },
              { $divide: [{ $subtract: ["$dateCloture", "$createdAt"] }, 60000] },
              null,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "_id",
        foreignField: "_id",
        as: "secteurInfo",
      },
    },
    { $unwind: { path: "$secteurInfo", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        secteur: {
          $ifNull: ["$secteurInfo.libelle", "$secteurInfo.code"],
        },
        secteurId: "$_id",
        totalInterventions: 1,
        interventionsTerminees: 1,
        delaiMoyenMinutes: 1,
      },
    },
  ]);
}

const interventionRepository = {
  create,
  existsBySite,
  findSiteIdsByClient,
  findByClient,
  findByTechnician,
  findById,
  findNearby,
  assignIfNearby,
  hasActiveMission,
  updateStatus,
  addNote,
  getStatsBySector,
};

export default interventionRepository;
