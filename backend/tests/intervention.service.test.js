import { beforeEach, describe, expect, jest, test } from "@jest/globals";

const interventionRepository = {
  create: jest.fn(),
  findByClient: jest.fn(),
  findByTechnician: jest.fn(),
  findById: jest.fn(),
  findNearby: jest.fn(),
  assignIfNearby: jest.fn(),
  hasActiveMission: jest.fn(),
  updateStatus: jest.fn(),
  addNote: jest.fn(),
};
const userRepository = {
  findById: jest.fn(),
  claimAssignment: jest.fn(),
  releaseAssignment: jest.fn(),
};
const siteRepository = {
  findById: jest.fn(),
};
const sectorRepository = {
  findActiveSectorById: jest.fn(),
};

jest.unstable_mockModule("../src/repositories/intervention.repository.js", () => ({
  default: interventionRepository,
}));
jest.unstable_mockModule("../src/repositories/user.repository.js", () => ({
  default: userRepository,
}));
jest.unstable_mockModule("../src/repositories/site.repository.js", () => ({
  default: siteRepository,
}));
jest.unstable_mockModule("../src/repositories/sector.repository.js", () => ({
  default: sectorRepository,
}));

const { default: interventionService } = await import("../src/services/intervention.service.js");

const technicianId = "507f1f77bcf86cd799439011";
const clientId = "507f1f77bcf86cd799439013";
const interventionId = "507f1f77bcf86cd799439012";
const position = { type: "Point", coordinates: [-9.2, 32.3] };

const eligibleTechnician = {
  _id: technicianId,
  role: "TECHNICIEN",
  isAvailable: true,
  lastPosition: position,
  assignmentLock: false,
};

describe("interventionService.takeIntervention", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    userRepository.findById.mockResolvedValue(eligibleTechnician);
    interventionRepository.hasActiveMission.mockResolvedValue(false);
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      statut: "A_PRENDRE_EN_CHARGE",
    });
    userRepository.claimAssignment.mockResolvedValue({ lastPosition: position });
  });

  test("takes an eligible intervention with the technician position and radius", async () => {
    const assigned = {
      _id: interventionId,
      statut: "AFFECTEE",
      technicien: technicianId,
      historique: [{
        action: "PRISE_EN_CHARGE",
        statut: "AFFECTEE",
        auteur: technicianId,
        date: new Date(),
      }],
    };
    interventionRepository.assignIfNearby.mockResolvedValue(assigned);

    const result = await interventionService.takeIntervention(
      technicianId,
      interventionId,
      10,
    );

    expect(result).toEqual(assigned);
    expect(result.statut).toBe("AFFECTEE");
    expect(result.technicien).toBe(technicianId);
    expect(result.historique[0].action).toBe("PRISE_EN_CHARGE");
    expect(result.historique[0].statut).toBe("AFFECTEE");
    expect(result.historique[0].auteur).toBe(technicianId);
    expect(result.historique[0].date).toBeInstanceOf(Date);
    expect(userRepository.claimAssignment).toHaveBeenCalledWith(technicianId);
    expect(interventionRepository.assignIfNearby).toHaveBeenCalledWith(
      interventionId,
      technicianId,
      position,
      10,
    );
  });

  test.each([
    { raison: "indisponible", disponible: false, missionActive: false },
    { raison: "déjà occupé", disponible: true, missionActive: true },
  ])("refuse un technicien $raison", async ({ disponible, missionActive }) => {
    userRepository.findById.mockResolvedValue({
      ...eligibleTechnician,
      isAvailable: disponible,
    });
    interventionRepository.hasActiveMission.mockResolvedValue(missionActive);

    await expect(
      interventionService.takeIntervention(technicianId, interventionId, 10),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(userRepository.claimAssignment).not.toHaveBeenCalled();
    expect(interventionRepository.assignIfNearby).not.toHaveBeenCalled();
  });

  test("rejects a malformed intervention id", async () => {
    await expect(
      interventionService.takeIntervention(technicianId, "not-an-id", 10),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(userRepository.findById).not.toHaveBeenCalled();
  });

  test("releases the assignment lock when the intervention is out of radius", async () => {
    interventionRepository.assignIfNearby.mockResolvedValue(null);

    await expect(
      interventionService.takeIntervention(technicianId, interventionId, 10),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(userRepository.releaseAssignment).toHaveBeenCalledWith(technicianId);
  });
});

describe("interventionService.updateInterventionStatus", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      statut: "AFFECTEE",
      technicien: technicianId,
    });
  });

  test("starts an assigned mission (AFFECTEE → EN_COURS)", async () => {
    const updated = { _id: interventionId, statut: "EN_COURS" };
    interventionRepository.updateStatus.mockResolvedValue(updated);

    const result = await interventionService.updateInterventionStatus(
      technicianId,
      interventionId,
      "EN_COURS",
    );

    expect(result).toEqual(updated);
    expect(interventionRepository.updateStatus).toHaveBeenCalledWith(
      interventionId,
      technicianId,
      "AFFECTEE",
      "EN_COURS",
    );
    expect(userRepository.releaseAssignment).not.toHaveBeenCalled();
  });

  test("closes a mission (EN_COURS → TERMINEE) and releases the technician", async () => {
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      statut: "EN_COURS",
      technicien: technicianId,
    });
    const updated = { _id: interventionId, statut: "TERMINEE" };
    interventionRepository.updateStatus.mockResolvedValue(updated);

    const result = await interventionService.updateInterventionStatus(
      technicianId,
      interventionId,
      "TERMINEE",
    );

    expect(result).toEqual(updated);
    expect(interventionRepository.updateStatus).toHaveBeenCalledWith(
      interventionId,
      technicianId,
      "EN_COURS",
      "TERMINEE",
    );
    expect(userRepository.releaseAssignment).toHaveBeenCalledWith(technicianId);
  });

  test("rejects an invalid target status", async () => {
    await expect(
      interventionService.updateInterventionStatus(technicianId, interventionId, "AFFECTEE"),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(interventionRepository.findById).not.toHaveBeenCalled();
  });

  test("rejects a technician who is not assigned", async () => {
    await expect(
      interventionService.updateInterventionStatus(clientId, interventionId, "EN_COURS"),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(interventionRepository.updateStatus).not.toHaveBeenCalled();
  });

  test("does not allow a technician to close an intervention directly from AFFECTEE", async () => {
    await expect(
      interventionService.updateInterventionStatus(technicianId, interventionId, "TERMINEE"),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(interventionRepository.updateStatus).not.toHaveBeenCalled();
  });

  test("returns 404 when the intervention does not exist", async () => {
    interventionRepository.findById.mockResolvedValue(null);
    await expect(
      interventionService.updateInterventionStatus(technicianId, interventionId, "EN_COURS"),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("interventionService.getMyIntervention", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns the intervention to its client author", async () => {
    const intervention = { _id: interventionId, client: clientId };
    interventionRepository.findById.mockResolvedValue(intervention);

    const result = await interventionService.getMyIntervention(clientId, interventionId);
    expect(result).toEqual(intervention);
  });

  test("returns the intervention to the assigned technician", async () => {
    const intervention = { _id: interventionId, client: clientId, technicien: technicianId };
    interventionRepository.findById.mockResolvedValue(intervention);

    const result = await interventionService.getMyIntervention(technicianId, interventionId);
    expect(result).toEqual(intervention);
  });

  test("rejects a non-participant with 403", async () => {
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      client: clientId,
      technicien: technicianId,
    });
    const stranger = "507f1f77bcf86cd799439099";
    await expect(
      interventionService.getMyIntervention(stranger, interventionId),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  test("returns 404 when the intervention does not exist", async () => {
    interventionRepository.findById.mockResolvedValue(null);
    await expect(
      interventionService.getMyIntervention(clientId, interventionId),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("interventionService.addInterventionNote", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      client: clientId,
      technicien: technicianId,
      statut: "EN_COURS",
    });
    interventionRepository.addNote.mockImplementation(async (id, note) => ({
      _id: id,
      notes: [note],
    }));
  });

  test("adds a note for the client author", async () => {
    const result = await interventionService.addInterventionNote(
      clientId,
      interventionId,
      "Le client constate une odeur inhabituelle.",
    );

    expect(result.notes).toHaveLength(1);
    expect(result.notes[0].auteur).toBe(clientId);
    expect(interventionRepository.addNote).toHaveBeenCalledWith(
      interventionId,
      expect.objectContaining({ auteur: clientId, texte: "Le client constate une odeur inhabituelle." }),
    );
  });

  test("adds a note for the assigned technician", async () => {
    await interventionService.addInterventionNote(technicianId, interventionId, "Arrivé sur site.");
    expect(interventionRepository.addNote).toHaveBeenCalledWith(
      interventionId,
      expect.objectContaining({ auteur: technicianId }),
    );
  });

  test("rejects a non-participant with 403", async () => {
    const stranger = "507f1f77bcf86cd799439099";
    await expect(
      interventionService.addInterventionNote(stranger, interventionId, "note"),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(interventionRepository.addNote).not.toHaveBeenCalled();
  });

  test("rejects a note on a completed intervention with 409", async () => {
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      client: clientId,
      statut: "TERMINEE",
    });
    await expect(
      interventionService.addInterventionNote(clientId, interventionId, "note"),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(interventionRepository.addNote).not.toHaveBeenCalled();
  });

  test("rejects a malformed intervention id with 400", async () => {
    await expect(
      interventionService.addInterventionNote(clientId, "bad-id", "note"),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test("returns 409 when the note cannot be appended (concurrent closure)", async () => {
    interventionRepository.addNote.mockResolvedValue(null);
    await expect(
      interventionService.addInterventionNote(clientId, interventionId, "note"),
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe("interventionService.createClientIntervention", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const payload = { titre: "Panne", description: "Desc", site: "507f1f77bcf86cd799439014" };

  test("creates an intervention for a site owned by the client in an active sector", async () => {
    siteRepository.findById.mockResolvedValue({
      _id: payload.site,
      client: clientId,
      secteur: "secteur-id",
      location: position,
    });
    sectorRepository.findActiveSectorById.mockResolvedValue({ _id: "secteur-id", isActive: true });
    const created = { _id: interventionId, statut: "A_PRENDRE_EN_CHARGE" };
    interventionRepository.create.mockResolvedValue(created);

    const result = await interventionService.createClientIntervention(clientId, payload);
    expect(result).toEqual(created);
    expect(interventionRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ statut: "A_PRENDRE_EN_CHARGE", client: clientId }),
    );
  });

  test("returns 404 when the site does not exist", async () => {
    siteRepository.findById.mockResolvedValue(null);
    await expect(
      interventionService.createClientIntervention(clientId, payload),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test("rejects a site owned by another client with 403", async () => {
    siteRepository.findById.mockResolvedValue({
      _id: payload.site,
      client: "507f1f77bcf86cd799439099",
      secteur: "secteur-id",
    });
    await expect(
      interventionService.createClientIntervention(clientId, payload),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  test("rejects an inactive or missing sector with 400", async () => {
    siteRepository.findById.mockResolvedValue({
      _id: payload.site,
      client: clientId,
      secteur: "secteur-id",
      location: position,
    });
    sectorRepository.findActiveSectorById.mockResolvedValue(null);
    await expect(
      interventionService.createClientIntervention(clientId, payload),
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});

describe("interventionService.listMyInterventions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("routes clients to findByClient and technicians to findByTechnician", async () => {
    userRepository.findById.mockResolvedValue({ _id: clientId, role: "CLIENT" });
    interventionRepository.findByClient.mockResolvedValue([]);
    await interventionService.listMyInterventions(clientId, { statut: "TERMINEE" });
    expect(interventionRepository.findByClient).toHaveBeenCalledWith(clientId, { statut: "TERMINEE" });

    userRepository.findById.mockResolvedValue({ _id: technicianId, role: "TECHNICIEN" });
    interventionRepository.findByTechnician.mockResolvedValue([]);
    await interventionService.listMyInterventions(technicianId, {});
    expect(interventionRepository.findByTechnician).toHaveBeenCalledWith(technicianId, {});
  });

  test("returns 404 for an unknown user", async () => {
    userRepository.findById.mockResolvedValue(null);
    await expect(
      interventionService.listMyInterventions(clientId, {}),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("interventionService.listNearbyInterventions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    interventionRepository.hasActiveMission.mockResolvedValue(false);
    interventionRepository.findNearby.mockResolvedValue([]);
  });

  test("returns nearby interventions for an eligible technician", async () => {
    userRepository.findById.mockResolvedValue(eligibleTechnician);
    const result = await interventionService.listNearbyInterventions(technicianId, 10);
    expect(result).toEqual([]);
    expect(interventionRepository.findNearby).toHaveBeenCalledWith(position, 10);
  });

  test("rejects an ineligible technician with 409", async () => {
    userRepository.findById.mockResolvedValue({ ...eligibleTechnician, isAvailable: false });
    await expect(
      interventionService.listNearbyInterventions(technicianId, 10),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(interventionRepository.findNearby).not.toHaveBeenCalled();
  });
});
