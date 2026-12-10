import jwt from "jsonwebtoken";
import AppError from "../errors/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const unauthorized = () =>
  new AppError("Invalid or missing authentication token", 401, "UNAUTHORIZED");

const authMiddleware = asyncHandler(async (req, res, next) => {
  const authorization = req.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) {
    throw unauthorized();
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError("JWT_SECRET is not configured", 500, "SERVER_CONFIGURATION");
  }

  let payload;
  try {
    payload = jwt.verify(match[1], secret);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw unauthorized();
    }
    throw error;
  }

  if (
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    !/^[a-f\d]{24}$/i.test(payload.sub)
  ) {
    throw unauthorized();
  }

  req.auth = { userId: payload.sub };
  next();
});

export default authMiddleware;