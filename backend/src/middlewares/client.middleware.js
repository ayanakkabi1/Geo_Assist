import AppError from "../errors/AppError.js";
import userRepository from "../repositories/user.repository.js";
import asyncHandler from "../utils/asyncHandler.js";

async function checkClient(req, res, next) {
  const user = await userRepository.findById(req.auth.userId);
  if (!user) {
    throw new AppError("Invalid authentication token", 401, "UNAUTHORIZED");
  }
  if (user.role !== "CLIENT") {
    throw new AppError("Client access required", 403, "FORBIDDEN");
  }

  next();
}

const handleClient = asyncHandler(checkClient);

function clientMiddleware(req, res, next) {
  return handleClient(req, res, next);
}

export default clientMiddleware;
