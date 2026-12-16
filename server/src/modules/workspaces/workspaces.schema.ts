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

export interface WorkspaceInvitationItem {
  id: string;
  workspace_id: string;
  email: string;
  role: Exclude<WorkspaceRole, "owner">;
  token: string;
  status: "pending" | "accepted" | "revoked";
  expires_at: string;
  created_at: string;
  invited_by: {
    id: string;
    full_name: string | null;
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
    description: z.string().trim().max(500).nullable().optional(),
    slug: slugSchema.optional()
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

//invitation to join workspace
export const createInvitationSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
  body: z.object({
    email: z.email("Invalid email address").trim().toLowerCase(),
    role: z.enum(["admin", "member", "viewer"], {
      message: "Role must be admin, member, or viewer",
    }),
  }),
});

export const workspaceInvitationParamSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
    invitationId: z.uuid("Invalid invitation ID"),
  }),
});

export const acceptInvitationSchema = z.object({
  params: z.object({
    token: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{64}$/i, "Invalid invitation token"),
  }),
});

export interface AcceptInvitationResult {
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  role: Exclude<WorkspaceRole, "owner">;
}

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>["body"];
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>["body"];
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>["body"];
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>["body"];