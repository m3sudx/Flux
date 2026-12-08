import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import type { WorkspaceListItem, WorkspaceRole } from "./workspaces.schema";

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
};