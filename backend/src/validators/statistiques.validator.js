import { z } from "zod";

const statistiquesQueryValidator = z
  .object({
    dateDebut: z.coerce.date().optional(),
    dateFin: z.coerce.date().optional(),
  })
  .refine(
    ({ dateDebut, dateFin }) => !dateDebut || !dateFin || dateDebut <= dateFin,
    { message: "dateDebut must be before or equal to dateFin", path: ["dateDebut"] },
  );

export default statistiquesQueryValidator;
