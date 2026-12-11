import AppError from "../errors/AppError.js";
import userRepository from "../repositories/user.repository.js";

async function updateAvailability(technicianId, isAvailable) {
  const user = await userRepository.updateById(technicianId, { isAvailable });
  if (!user) throw new AppError("Technician not found", 404, "NOT_FOUND");
  return user;
}

async function updatePosition(technicianId, position) {
  const user = await userRepository.updateById(technicianId, {
    lastPosition: position,
    positionUpdatedAt: new Date(),
  });
  if (!user) throw new AppError("Technician not found", 404, "NOT_FOUND");
  return user;
}

const technicienService = { updateAvailability, updatePosition };

export default technicienService;
