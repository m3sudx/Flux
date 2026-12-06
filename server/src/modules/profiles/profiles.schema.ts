import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z
    .object({
      full_name: z.string().trim().min(1).max(120).optional(),
      avatar_url: z.union([z.url(), z.null()]).optional(),
      bio: z.union([z.string().trim().max(500), z.null()]).optional(),
    })
    .strict()
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one profile field must be provided",
    }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>["body"];
