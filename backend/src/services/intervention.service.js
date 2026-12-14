import AppError from "../errors/AppError.js";
import interventionRepository from "../repositories/intervention.repository.js";
import sectorRepository from "../repositories/sector.repository.js";
import siteRepository from "../repositories/site.repository.js";
import userRepository from "../repositories/user.repository.js";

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

async function listMyInterventions(userId, filters) {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError("User not found", 404, "NOT_FOUND");
  if (user.role === "CLIENT") return interventionRepository.findByClient(userId, filters);
  return interventionRepository.findByTechnician(userId, filters);
}

async function getMyIntervention(userId, interventionId) {
  const intervention = await interventionRepository.findById(interventionId);
  if (!intervention) {
    throw new AppError("Intervention not found", 404, "NOT_FOUND");
  }
  if (
    String(intervention.client) !== String(userId) &&
    String(intervention.technicien?._id ?? intervention.technicien) !== String(userId)
  ) {
    throw new AppError("You do not own this intervention", 403, "FORBIDDEN");
  }
  return intervention;
}

async function listNearbyInterventions(technicianId, rayonKm) {
  const technician = await userRepository.findById(technicianId);
  if (!technician || technician.role !== "TECHNICIEN" || !technician.isAvailable || !technician.lastPosition || technician.assignmentLock || await interventionRepository.hasActiveMission(technicianId)) {
    throw new AppError("Technician is not eligible for nearby missions", 409, "CONFLICT");
  }

  return interventionRepository.findNearby(technician.lastPosition, rayonKm);
}

async function takeIntervention(technicianId, interventionId, rayonKm) {
  if (!/^[a-f\d]{24}$/i.test(interventionId)) {
    throw new AppError("Invalid intervention ID", 400, "BAD_REQUEST");
  }

  const technician = await userRepository.findById(technicianId);
  if (!technician || technician.role !== "TECHNICIEN" || !technician.isAvailable || !technician.lastPosition || technician.assignmentLock || await interventionRepository.hasActiveMission(technicianId)) {
    throw new AppError("Technician is not eligible for assignment", 409, "CONFLICT");
  }

  const intervention = await interventionRepository.findById(interventionId);
  if (!intervention) {
    throw new AppError("Intervention not found", 404, "NOT_FOUND");
  }
  if (intervention.statut !== "A_PRENDRE_EN_CHARGE") {
    throw new AppError("Intervention has already been taken", 409, "CONFLICT");
  }

  const claimedTechnician = await userRepository.claimAssignment(technicianId);
  if (!claimedTechnician) {
    throw new AppError("Technician already has an active mission", 409, "CONFLICT");
  }

  let assigned;
  try {
    assigned = await interventionRepository.assignIfNearby(
      interventionId,
      technicianId,
      claimedTechnician.lastPosition,
      rayonKm,
    );
  } catch (error) {
    await userRepository.releaseAssignment(technicianId);
    throw error;
  }
  if (!assigned) {
    await userRepository.releaseAssignment(technicianId);
    // A concurrent request may have assigned it after the first read.
    const current = await interventionRepository.findById(interventionId);
    throw new AppError(
      current?.statut !== "A_PRENDRE_EN_CHARGE"
        ? "Intervention has already been taken"
        : "Intervention is outside your search radius",
      409,
      "CONFLICT",
    );
  }
  return assigned;
}

async function updateInterventionStatus(technicianId, interventionId, nextStatut) {
  if (!/^[a-f\d]{24}$/i.test(interventionId)) {
    throw new AppError("Invalid intervention ID", 400, "BAD_REQUEST");
  }

  if (!["EN_COURS", "TERMINEE"].includes(nextStatut)) {
    throw new AppError("Invalid intervention status", 400, "BAD_REQUEST");
  }

  const intervention = await interventionRepository.findById(interventionId);
  if (!intervention) throw new AppError("Intervention not found", 404, "NOT_FOUND");
  if (String(intervention.technicien?._id ?? intervention.technicien) !== String(technicianId)) {
    throw new AppError("You are not assigned to this intervention", 403, "FORBIDDEN");
  }

  const expected = nextStatut === "EN_COURS" ? "AFFECTEE" : "EN_COURS";
  if (intervention.statut !== expected) {
    throw new AppError("Invalid intervention status transition", 409, "CONFLICT");
  }

  const updated = await interventionRepository.updateStatus(
    interventionId,
    technicianId,
    expected,
    nextStatut,
  );
  if (!updated) throw new AppError("Intervention status changed", 409, "CONFLICT");
  if (nextStatut === "TERMINEE") await userRepository.releaseAssignment(technicianId);
  return updated;
}

async function addInterventionNote(userId, interventionId, texte) {
  if (!/^[a-f\d]{24}$/i.test(interventionId)) {
    throw new AppError("Invalid intervention ID", 400, "BAD_REQUEST");
  }

  const intervention = await interventionRepository.findById(interventionId);
  if (!intervention) throw new AppError("Intervention not found", 404, "NOT_FOUND");
  const isParticipant =
    String(intervention.client) === String(userId) ||
    String(intervention.technicien?._id ?? intervention.technicien) === String(userId);
  if (!isParticipant) throw new AppError("You are not a participant", 403, "FORBIDDEN");
  if (intervention.statut === "TERMINEE") {
    throw new AppError("Completed interventions cannot receive notes", 409, "CONFLICT");
  }

  const updated = await interventionRepository.addNote(interventionId, {
    auteur: userId,
    texte,
    createdAt: new Date(),
  });
  if (!updated) throw new AppError("Intervention is already completed", 409, "CONFLICT");
  return updated;
}

const interventionService = {
  createClientIntervention,
  listMyInterventions,
  getMyIntervention,
  listNearbyInterventions,
  takeIntervention,
  updateInterventionStatus,
  addInterventionNote,
};

export default interventionService;
