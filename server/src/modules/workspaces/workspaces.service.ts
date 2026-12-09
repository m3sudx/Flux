import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  WorkspaceListItem,
  WorkspaceRole,
} from "./workspaces.schema";

export const workspacesService = {
  async listWorkspaces(accessToken: string): Promise<WorkspaceListItem[]> {
    const supabase = createUserSupabaseClient(accessToken);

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
      `
      )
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
      `
      )
      .eq("id", workspaceId)
      .single();

    if (error || !data) {
      throw new ApiError(404, "Workspace not found");
    }

    const memberCount = Array.isArray(data.workspace_members)
      ? data.workspace_members[0]?.count ?? 0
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
    input: UpdateWorkspaceInput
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
          "Unable to update workspace or insufficient permissions"
        );
      }
      throw new ApiError(500, error.message);
    }

    if (!data) {
      throw new ApiError(
        403,
        "Unable to update workspace or insufficient permissions"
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
        "Unable to delete workspace or insufficient permissions"
      );
    }
  },
};