import { z } from "zod";

export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";

export interface WorkspaceListItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  role: WorkspaceRole;
  created_at: string;
}

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters")
  .max(60)
  .regex(
    /^[a-z0-9-]+$/,
    "Slug can only contain lowercase letters, numbers, and hyphens"
  );

export const workspaceIdParamSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
});

export const createWorkspaceSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    slug: slugSchema,
    description: z.string().trim().max(500).nullable().optional(),
  }),
});

export const updateWorkspaceSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      slug: slugSchema.optional(),
      description: z.string().trim().max(500).nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>["body"];
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>["body"];