
import { z } from "zod";

const lifestyleSchema = z.object({
  foodPreference: z.string().max(30).optional(),
  sleepSchedule: z.string().max(30).optional(),
  cleanliness: z.string().max(30).optional(),
  personality: z.string().max(30).optional(),
  smoking: z.string().max(30).optional(),
  drinking: z.string().max(30).optional(),
  dailyRoutine: z.string().max(500).optional(),
});

const preferencesSchema = z.object({
  preferredGender: z.enum(["MALE", "FEMALE", "ANY"]).optional(),
  preferredAreas: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  minBudget: z.number().min(0).optional(),
  maxBudget: z.number().min(0).optional(),
  stayDuration: z.string().max(50).optional(),
  moveInDate: z.coerce.date().optional(),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(50).optional(),
    gender: z
      .enum(["MALE", "FEMALE", "NON_BINARY", "PREFER_NOT_TO_SAY"])
      .optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    age: z.number().int().min(18).max(100).optional(),
    occupation: z.string().max(50).optional(),
    lifestyle: lifestyleSchema.optional(),
    preferences: preferencesSchema.optional(),
    aboutMe: z.string().max(1000).optional(),
    interests: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
    lookingFor: z
      .array(z.enum(["ROOM", "ROOMMATE"]))
      .min(1)
      .max(2)
      .optional(),
  }).refine(
    (data) => {
      const min = data.preferences?.minBudget;
      const max = data.preferences?.maxBudget;

      return min === undefined || max === undefined || min <= max;
    },
    {
      message: "Minimum budget cannot exceed maximum budget.",
      path: ["preferences", "minBudget"],
    }
  ),
});

export const discoverUsersSchema = z.object({
  query: z.object({
    area: z.string().trim().max(100).optional(),
    minBudget: z.coerce.number().min(0).optional(),
    maxBudget: z.coerce.number().min(0).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});
