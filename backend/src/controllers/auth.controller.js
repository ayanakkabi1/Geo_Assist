import authService from "../services/auth.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const login = asyncHandler(async (req, res) => {
  const { token, user } = await authService.login(req.body);
  res.status(200).json({
    success: true,
    token,
    user,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.auth.userId);
  res.status(200).json({
    success: true,
    user,
  });
});