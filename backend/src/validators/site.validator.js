import { z } from "zod";

const geoJsonPointSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([
    z
      .number()
      .finite()
      .min(-180, "Longitude must be at least -180")
      .max(180, "Longitude must be at most 180"),
    z
      .number()
      .finite()
      .min(-90, "Latitude must be at least -90")
      .max(90, "Latitude must be at most 90"),
  ]),
});

const createSiteValidator = z.object({
  nom: z.string().trim().min(1, "Site name is required"),
  adresse: z.string().trim().min(1, "Site address is required"),
  secteur: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "A valid sector ID is required"),
  location: geoJsonPointSchema,
});

const updateSiteValidator = createSiteValidator.partial().refine(
  (site) => Object.keys(site).length > 0,
  "At least one field must be provided",
);

export { updateSiteValidator };
export default createSiteValidator;
