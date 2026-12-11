import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import type { CreateProjectInput, UpdateProjectInput } from "./projects.schema";

const projectFields = "id, workspace_id, name, description, status, created_by, created_at";

export const projectsService = {
  async listByWorkspace(accessToken: string, workspaceId: string) {
    const { data, error } = await createUserSupabaseClient(accessToken)
      .from("projects")
      .select(projectFields)
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) throw new ApiError(500, error.message);
    return data ?? [];
  },

  async create(accessToken: string, userId: string, workspaceId: string, input: CreateProjectInput) {
    const { data, error } = await createUserSupabaseClient(accessToken)
      .from("projects")
      .insert({
        workspace_id: workspaceId,
        name: input.name,
        description: input.description ?? null,
        created_by: userId,
      })
      .select(projectFields)
      .single();

    if (error) throw new ApiError(error.code === "42501" ? 403 : 500, error.message);
    return data;
  },

  async getById(accessToken: string, projectId: string) {
    const { data, error } = await createUserSupabaseClient(accessToken)
      .from("projects")
      .select(projectFields)
      .eq("id", projectId)
      .single();

    if (error || !data) throw new ApiError(404, "Project not found");
    return data;
  },

  async update(accessToken: string, projectId: string, input: UpdateProjectInput) {
    const { data, error } = await createUserSupabaseClient(accessToken)
      .from("projects")
      .update(input)
      .eq("id", projectId)
      .select(projectFields)
      .single();

    if (error || !data) {
      const forbidden = error?.code === "42501" || error?.code === "PGRST116";
      throw new ApiError(forbidden ? 403 : 500, error?.message ?? "Unable to update project");
    }
    return data;
  },

  async delete(accessToken: string, projectId: string) {
    const { data, error } = await createUserSupabaseClient(accessToken)
      .from("projects")
      .delete()
      .eq("id", projectId)
      .select("id")
      .single();

    if (error || !data) {
      const forbidden = error?.code === "42501" || error?.code === "PGRST116";
      throw new ApiError(forbidden ? 403 : 500, error?.message ?? "Unable to delete project");
    }
  },
};
