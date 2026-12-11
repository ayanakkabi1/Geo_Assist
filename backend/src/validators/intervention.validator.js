import { z } from "zod";

const createInterventionValidator = z.object({
  titre: z.string().trim().min(1, "Intervention title is required"),
  description: z.string().trim().min(1, "Intervention description is required"),
  site: z.string().regex(/^[a-f\d]{24}$/i, "A valid site ID is required"),
});

export default createInterventionValidator;
