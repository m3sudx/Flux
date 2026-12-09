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

export interface WorkspaceMemberItem {
  user_id: string;
  role: WorkspaceRole;
  joined_at: string;
  profile: {
    id: string;
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
  } | null;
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

export const workspaceMemberParamSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
    userId: z.uuid("Invalid user ID"),
  }),
});

export const updateMemberRoleSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
    userId: z.uuid("Invalid user ID"),
  }),
  body: z.object({
    role: z.enum(["admin", "member", "viewer"], {
      message: "Role must be admin, member, or viewer",
    }),
  }),
});

export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>["body"];

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>["body"];
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>["body"];