import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import { CreateSubtaskInput, UpdateSubtaskInput } from "./subtasks.schema";

const fail = (error: { code?: string; message: string }): never => {
  if (error.code === "PGRST116") throw new ApiError(404, "Resource not found");
  if (error.code === "42501") throw new ApiError(403, "You do not have permission to perform this action");
  throw new ApiError(500, error.message);
};

const getContext = async (
  accessToken: string,
  workspaceId: string,
  taskId: string,
  userId: string,
  write: boolean
) => {
  const supabase = createUserSupabaseClient(accessToken);
  const { data: membership, error: membershipError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .maybeSingle();
  if (membershipError) fail(membershipError);
  if (!membership) throw new ApiError(403, "You do not have access to this workspace");
  if (write && !["owner", "admin", "member"].includes(membership.role)) {
    throw new ApiError(403, "Viewers cannot modify subtasks");
  }

  const { data: task, error: taskError } = await supabase
    .from("tasks")
    .select("id")
    .eq("id", taskId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();
  if (taskError) fail(taskError);
  if (!task) throw new ApiError(404, "Task not found in this workspace");
  return supabase;
};

export const subtasksService = {
  async createSubtask(accessToken: string, workspaceId: string, taskId: string, userId: string, input: CreateSubtaskInput) {
    const supabase = await getContext(accessToken, workspaceId, taskId, userId, true);
    const { data, error } = await supabase.from("subtasks")
      .insert({ task_id: taskId, title: input.title, ...(input.position === undefined ? {} : { position: input.position }) })
      .select("*").single();
    if (error) fail(error);
    return data;
  },

  async listSubtasks(accessToken: string, workspaceId: string, taskId: string, userId: string) {
    const supabase = await getContext(accessToken, workspaceId, taskId, userId, false);
    const { data, error } = await supabase.from("subtasks").select("*")
      .eq("task_id", taskId).order("position", { ascending: true });
    if (error) fail(error);
    return data;
  },

  async updateSubtask(accessToken: string, workspaceId: string, taskId: string, subtaskId: string, userId: string, input: UpdateSubtaskInput) {
    const supabase = await getContext(accessToken, workspaceId, taskId, userId, true);
    const { data, error } = await supabase.from("subtasks").update(input)
      .eq("id", subtaskId).eq("task_id", taskId).select("*").single();
    if (error) fail(error);
    return data;
  },

  async deleteSubtask(accessToken: string, workspaceId: string, taskId: string, subtaskId: string, userId: string) {
    const supabase = await getContext(accessToken, workspaceId, taskId, userId, true);
    const { data, error } = await supabase.from("subtasks").delete()
      .eq("id", subtaskId).eq("task_id", taskId).select("*").single();
    if (error) fail(error);
    return data;
  },
};
