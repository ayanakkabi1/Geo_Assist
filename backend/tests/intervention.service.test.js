import { beforeEach, describe, expect, jest, test } from "@jest/globals";

const interventionRepository = {
  findById: jest.fn(),
  hasActiveMission: jest.fn(),
  assignIfNearby: jest.fn(),
  updateStatus: jest.fn(),
};
const userRepository = {
  findById: jest.fn(),
  claimAssignment: jest.fn(),
  releaseAssignment: jest.fn(),
};

jest.unstable_mockModule("../src/repositories/intervention.repository.js", () => ({
  default: interventionRepository,
}));
jest.unstable_mockModule("../src/repositories/user.repository.js", () => ({
  default: userRepository,
}));

const { default: interventionService } = await import("../src/services/intervention.service.js");

const technicianId = "507f1f77bcf86cd799439011";
const interventionId = "507f1f77bcf86cd799439012";
const position = { type: "Point", coordinates: [-9.2, 32.3] };

describe("interventionService.takeIntervention", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    userRepository.findById.mockResolvedValue({
      _id: technicianId,
      role: "TECHNICIEN",
      isAvailable: true,
      lastPosition: position,
      assignmentLock: false,
    });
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
      _id: technicianId,
      role: "TECHNICIEN",
      isAvailable: disponible,
      lastPosition: position,
      assignmentLock: false,
    });
    interventionRepository.hasActiveMission.mockResolvedValue(missionActive);

    await expect(
      interventionService.takeIntervention(technicianId, interventionId, 10),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(userRepository.claimAssignment).not.toHaveBeenCalled();
    expect(interventionRepository.assignIfNearby).not.toHaveBeenCalled();
  });

  test("does not allow a technician to close an intervention directly from AFFECTEE", async () => {
    interventionRepository.findById.mockResolvedValue({
      _id: interventionId,
      statut: "AFFECTEE",
      technicien: technicianId,
    });

    await expect(
      interventionService.updateInterventionStatus(technicianId, interventionId, "TERMINEE"),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(interventionRepository.updateStatus).not.toHaveBeenCalled();
  });
});
