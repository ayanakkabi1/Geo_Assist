import AppError from "../errors/AppError.js";

function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new AppError("Invalid query parameters", 400, "BAD_REQUEST", details));
    }
    req.validatedQuery = result.data;
    next();
  };
}

export default validateQuery;
