
import { z } from "zod";

const listingFields = {
  title: z.string().trim().min(5).max(100),
  description: z.string().trim().min(20).max(2000),

  location: z.object({
    city: z.string().trim().min(2).max(100),
    area: z.string().trim().min(2).max(100),
    landmark: z.string().trim().max(150).optional(),
  }),

  rentPerPerson: z.number().positive(),
  deposit: z.number().min(0),

  availableFrom: z.coerce.date(),

  stayDuration: z.string().min(2).max(50),

  totalOccupants: z.number().int().min(1).max(20),
  availableSpots: z.number().int().min(1).max(20),

  facilities: z.array(z.string().trim().min(1).max(50)).max(30),
};

export const createListingSchema = z.object({
  body: z.object(listingFields).refine(
    (data) => data.availableSpots <= data.totalOccupants,
    {
      message: "Available spots cannot exceed total occupants.",
      path: ["availableSpots"],
    }
  ),
});

export const updateListingSchema = z.object({
  params: z.object({
    listingId: z.string().min(1),
  }),

  body: z.object({
    ...listingFields,
    status: z.enum(["ACTIVE", "FULL", "CLOSED"]).optional(),
  })
    .partial()
    .refine(
      (data) => {
        if (
          data.availableSpots !== undefined &&
          data.totalOccupants !== undefined
        ) {
          return data.availableSpots <= data.totalOccupants;
        }

        return true;
      },
      {
        message: "Available spots cannot exceed total occupants.",
        path: ["availableSpots"],
      }
    ),
});
