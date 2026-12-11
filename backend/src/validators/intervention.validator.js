import { z } from "zod";

const createInterventionValidator = z.object({
  titre: z.string().trim().min(1, "Intervention title is required"),
  description: z.string().trim().min(1, "Intervention description is required"),
  site: z.string().regex(/^[a-f\d]{24}$/i, "A valid site ID is required"),
});

const listInterventionQueryValidator = z.object({
  statut: z.enum(["A_PRENDRE_EN_CHARGE", "AFFECTEE", "EN_COURS", "TERMINEE"]).optional(),
  secteur: z.string().regex(/^[a-f\d]{24}$/i, "A valid sector ID is required").optional(),
});

const nearbyInterventionQueryValidator = z.object({
  rayon: z.coerce.number().finite().min(0.1).max(50).default(5),
});

export { listInterventionQueryValidator, nearbyInterventionQueryValidator };
export default createInterventionValidator;
