import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import { randomBytes } from "node:crypto";
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  WorkspaceListItem,
  WorkspaceMemberItem,
  WorkspaceRole,
  UpdateMemberRoleInput,
  CreateInvitationInput,
  WorkspaceInvitationItem,
  AcceptInvitationResult,
} from "./workspaces.schema";

export const workspacesService = {
 async listWorkspaces(accessToken: string): Promise<WorkspaceListItem[]> {
    const supabase = createUserSupabaseClient(accessToken);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new ApiError(401, "Not authenticated");
    }

    const { data, error } = await supabase
      .from("workspace_members")
      .select(
        `
        role,
        workspaces (
          id,
          name,
          slug,
          description,
          created_at
        )
      `,
      )
      .eq("user_id", user.id)
      .order("joined_at", { ascending: false });

    if (error) {
      throw new ApiError(500, error.message);
    }

    return (data ?? [])
      .filter((row) => row.workspaces !== null)
      .map((row) => {
        const ws = Array.isArray(row.workspaces)
          ? row.workspaces[0]
          : row.workspaces;

        return {
          id: ws.id,
          name: ws.name,
          slug: ws.slug,
          description: ws.description,
          role: row.role as WorkspaceRole,
          created_at: ws.created_at,
        };
      });
  },
  async createWorkspace(accessToken: string, input: CreateWorkspaceInput) {
    const supabase = createUserSupabaseClient(accessToken);

    //remote procedure call to create workspace with owner
    const { data, error } = await supabase
      .rpc("create_workspace_with_owner", {
        p_name: input.name,
        p_slug: input.slug,
        p_description: input.description ?? null,
      })
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new ApiError(409, "Workspace slug is already taken");
      }
      throw new ApiError(500, error.message);
    }

    return data;
  },

  async getWorkspaceById(accessToken: string, workspaceId: string) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspaces")
      .select(
        `
        id,
        name,
        slug,
        description,
        created_by,
        created_at,
        updated_at,
        workspace_members (count)
      `,
      )
      .eq("id", workspaceId)
      .single();

    if (error || !data) {
      throw new ApiError(404, "Workspace not found");
    }

    const memberCount = Array.isArray(data.workspace_members)
      ? (data.workspace_members[0]?.count ?? 0)
      : 0;

    const { workspace_members: _members, ...workspace } = data;

    return {
      ...workspace,
      member_count: memberCount,
    };
  },

  async updateWorkspace(
    accessToken: string,
    workspaceId: string,
    input: UpdateWorkspaceInput,
  ) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspaces")
      .update(input)
      .eq("id", workspaceId)
      .select("id, name, slug, description, updated_at")
      .single();

    if (error) {
      console.error("UPDATE WORKSPACE ERROR:", error);

      if (error.code === "23505") {
        throw new ApiError(409, "Workspace slug is already taken");
      }
      if (error.code === "PGRST116") {
        throw new ApiError(
          403,
          "Unable to update workspace or insufficient permissions",
        );
      }
      throw new ApiError(500, error.message);
    }

    if (!data) {
      throw new ApiError(
        403,
        "Unable to update workspace or insufficient permissions",
      );
    }

    return data;
  },

  async deleteWorkspace(accessToken: string, workspaceId: string) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspaces")
      .delete()
      .eq("id", workspaceId)
      .select("id")
      .single();

    if (error || !data) {
      throw new ApiError(
        403,
        "Unable to delete workspace or insufficient permissions",
      );
    }
  },

  //workapace-members

  async listMembers(
    accessToken: string,
    workspaceId: string,
  ): Promise<WorkspaceMemberItem[]> {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspace_members")
      .select(
        `
        user_id,
        role,
        joined_at,
        profiles (
          id,
          full_name,
          email,
          avatar_url
        )
      `,
      )
      .eq("workspace_id", workspaceId)
      .order("joined_at", { ascending: true });

    if (error) {
      throw new ApiError(500, error.message);
    }

    return (data ?? []).map((row) => {
      const profile = Array.isArray(row.profiles)
        ? (row.profiles[0] ?? null)
        : (row.profiles ?? null);

      return {
        user_id: row.user_id,
        role: row.role as WorkspaceRole,
        joined_at: row.joined_at,
        profile,
      };
    });
  },

  async updateMemberRole(
    accessToken: string,
    workspaceId: string,
    targetUserId: string,
    input: UpdateMemberRoleInput,
  ) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspace_members")
      .update({ role: input.role })
      .eq("workspace_id", workspaceId)
      .eq("user_id", targetUserId)
      .neq("role", "owner") // prevents demoting the workspace owner
      .select("workspace_id, user_id, role, joined_at")
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        throw new ApiError(
          403,
          "Unable to update member role or insufficient permissions",
        );
      }
      throw new ApiError(500, error.message);
    }

    if (!data) {
      throw new ApiError(
        403,
        "Unable to update member role or insufficient permissions",
      );
    }

    return data;
  },

  async removeMember(
    accessToken: string,
    workspaceId: string,
    targetUserId: string,
  ) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspace_members")
      .delete()
      .eq("workspace_id", workspaceId)
      .eq("user_id", targetUserId)
      .neq("role", "owner") // prevents removing the workspace owner
      .select("user_id")
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        throw new ApiError(
          403,
          "Unable to remove member or insufficient permissions",
        );
      }
      throw new ApiError(500, error.message);
    }

    if (!data) {
      throw new ApiError(
        403,
        "Unable to remove member or insufficient permissions",
      );
    }
  },

  //invitations
  async createInvitation(
    accessToken: string,
    workspaceId: string,
    invitedBy: string,
    input: CreateInvitationInput,
  ) {
    const supabase = createUserSupabaseClient(accessToken);

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    const { data, error } = await supabase
      .from("workspace_invitations")
      .insert({
        workspace_id: workspaceId,
        email: input.email,
        role: input.role,
        token,
        invited_by: invitedBy,
        expires_at: expiresAt,
      })
      .select(
        "id, workspace_id, email, role, token, status, expires_at, created_at",
      )
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new ApiError(409, "An invitation for this email already exists");
      }
      if (error.code === "42501") {
        throw new ApiError(403, "Insufficient permissions to invite members");
      }
      throw new ApiError(500, error.message);
    }
    return data;
  },

  async listInvitations(
    accessToken: string,
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceInvitationItem[]> {
    const supabase = createUserSupabaseClient(accessToken);

    // Ensure caller is an owner or admin (otherwise RLS silently returns [])
    const { data: membership, error: memberError } = await supabase
      .from("workspace_members")
      .select("role")
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId)
      .maybeSingle();

    if (memberError) {
      throw new ApiError(500, memberError.message);
    }

    if (!membership || !["owner", "admin"].includes(membership.role)) {
      throw new ApiError(403, "Insufficient permissions to view invitations");
    }

    const { data, error } = await supabase
      .from("workspace_invitations")
      .select(
        `
        id,
        workspace_id,
        email,
        role,
        token,
        status,
        expires_at,
        created_at,
        profiles (
          id,
          full_name,
          avatar_url
        )
      `,
      )
      .eq("workspace_id", workspaceId)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      throw new ApiError(500, error.message);
    }

    return (data ?? []).map((row) => {
      const inviter = Array.isArray(row.profiles)
        ? (row.profiles[0] ?? null)
        : (row.profiles ?? null);

      return {
        id: row.id,
        workspace_id: row.workspace_id,
        email: row.email,
        role: row.role as Exclude<WorkspaceRole, "owner">,
        token: row.token,
        status: row.status as "pending" | "accepted" | "revoked",
        expires_at: row.expires_at,
        created_at: row.created_at,
        invited_by: inviter,
      };
    });
  },

  async revokeInvitation(
    accessToken: string,
    workspaceId: string,
    invitationId: string,
  ) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from("workspace_invitations")
      .update({ status: "revoked" })
      .eq("id", invitationId)
      .eq("workspace_id", workspaceId)
      .eq("status", "pending")
      .select("id")
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        throw new ApiError(
          404,
          "Pending invitation not found or insufficient permissions",
        );
      }
      throw new ApiError(500, error.message);
    }

    if (!data) {
      throw new ApiError(
        404,
        "Pending invitation not found or insufficient permissions",
      );
    }
  },

  async acceptInvitation(
    accessToken: string,
    token: string,
  ): Promise<AcceptInvitationResult> {
    const supabase = createUserSupabaseClient(accessToken);

    //Remote Procedure Call.
    const { data, error } = await supabase.rpc("accept_workspace_invitation", {
      p_token: token,
    });

    if (error) {
      switch (error.code) {
        case "P0001":
          throw new ApiError(401, "Not authenticated");
        case "P0002":
          throw new ApiError(404, "Invitation not found");
        case "P0003":
          throw new ApiError(
            409,
            "Invitation has already been used or revoked",
          );
        case "P0004":
          throw new ApiError(410, "Invitation has expired");
        case "P0005":
          throw new ApiError(
            403,
            "This invitation was sent to a different email address",
          );
        default:
          throw new ApiError(500, error.message);
      }
    }

    return data as AcceptInvitationResult;
  },
};
