import AppError from "../errors/AppError.js";
import userRepository from "../repositories/user.repository.js";
import asyncHandler from "../utils/asyncHandler.js";

function requireRole(role) {
  return asyncHandler(async (req, res, next) => {
    const user = await userRepository.findById(req.auth.userId);
    if (!user) {
      throw new AppError("Invalid authentication token", 401, "UNAUTHORIZED");
    }
    if (user.role !== role) {
      throw new AppError(`${role} access required`, 403, "FORBIDDEN");
    }

    next();
  });
}

export default requireRole;
