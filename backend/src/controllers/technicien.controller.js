import asyncHandler from "../utils/asyncHandler.js";
import technicienService from "../services/technicien.service.js";

const updateMyAvailability = asyncHandler(async (req, res) => {
  const user = await technicienService.updateAvailability(
    req.auth.userId,
    req.validatedBody.isAvailable,
  );
  res.status(200).json({ success: true, user });
});

const updateMyPosition = asyncHandler(async (req, res) => {
  const user = await technicienService.updatePosition(
    req.auth.userId,
    req.validatedBody.position,
  );
  res.status(200).json({ success: true, user });
});

export { updateMyAvailability, updateMyPosition };
