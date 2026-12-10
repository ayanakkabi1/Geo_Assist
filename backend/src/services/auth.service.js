import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import AppError from "../errors/AppError.js";
import userRepository from "../repositories/user.repository.js";

const invalidCredentials = () =>
  new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError("JWT_SECRET is not configured", 500, "SERVER_CONFIGURATION");
  }
  return secret;
};

const serializeUser = (user) => ({
  _id: user._id,
  nom: user.nom,
  email: user.email,
  role: user.role,
  isAvailable: user.isAvailable,
  lastPosition: user.lastPosition,
  positionUpdatedAt: user.positionUpdatedAt,
});

const login = async ({ email, password } = {}) => {
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || typeof password !== "string" || !password) {
    throw invalidCredentials();
  }

  const user = await userRepository.findByEmail(normalizedEmail, {
    includePassword: true,
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw invalidCredentials();
  }

  const token = jwt.sign({}, getJwtSecret(), {
    subject: user._id.toString(),
    expiresIn: "1d",
  });

  return { token, user: serializeUser(user) };
};

const getMe = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError("Invalid authentication token", 401, "UNAUTHORIZED");
  }

  return serializeUser(user);
};

const authService = { login, getMe };

export default authService;
