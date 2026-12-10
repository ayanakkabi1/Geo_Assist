import AppError from "../errors/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

function validate(schema) {
  return asyncHandler(async (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      throw new AppError("Invalid request body", 400, "BAD_REQUEST", details);
    }

    req.validatedBody = result.data;
    next();
  });
}

export default validate;
