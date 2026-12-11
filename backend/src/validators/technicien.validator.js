import { z } from "zod";

const geoJsonPointSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([
    z.number().finite().min(-180, "Longitude must be at least -180").max(180, "Longitude must be at most 180"),
    z.number().finite().min(-90, "Latitude must be at least -90").max(90, "Latitude must be at most 90"),
  ]),
});

const updateAvailabilityValidator = z.object({
  isAvailable: z.boolean(),
});

const updatePositionValidator = z.object({
  position: geoJsonPointSchema,
});

export { updateAvailabilityValidator, updatePositionValidator };
