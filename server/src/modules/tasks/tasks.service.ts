import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import { CreateTaskInput, MoveTaskInput, TaskFilters, UpdateTaskInput } from "./tasks.schema";

const fail = (error: { code?: string; message: string }): never => {
  if (error.code === "PGRST116") throw new ApiError(404, "Resource not found");
  if (error.code === "42501") throw new ApiError(403, "You do not have permission to perform this action");
  if (error.code === "23503") throw new ApiError(400, "Invalid project or assignee");
  throw new ApiError(500, error.message);
};

export const listProjectTasks = async (
  accessToken: string,
  projectId: string,
  filters: TaskFilters
) => {
  const supabase = createUserSupabaseClient(accessToken);
  let query = supabase.from("tasks").select("*").eq("project_id", projectId);

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.priority) query = query.eq("priority", filters.priority);
  if (filters.assigneeId === "unassigned") query = query.is("assignee_id", null);
  else if (filters.assigneeId) query = query.eq("assignee_id", filters.assigneeId);

  const { data, error } = await query.order("position", { ascending: true });
  if (error) fail(error);
  return data;
};

export const createProjectTask = async (
  accessToken: string,
  projectId: string,
  creatorId: string,
  input: CreateTaskInput
) => {
  const supabase = createUserSupabaseClient(accessToken);
  // Derive workspace_id from the project so clients cannot assign a task to another workspace.
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, workspace_id")
    .eq("id", projectId)
    .single();
  if (projectError) fail(projectError);
  if (!project) throw new ApiError(404, "Project not found");

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      ...input,
      project_id: project.id,
      workspace_id: project.workspace_id,
      creator_id: creatorId,
    })
    .select("*")
    .single();
  if (error) fail(error);
  return data;
};

export const getTaskDetails = async (accessToken: string, taskId: string) => {
  const supabase = createUserSupabaseClient(accessToken);
  const { data: task, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .single();
  if (error) fail(error);

  const [subtasksResult, commentsResult] = await Promise.all([
    supabase.from("subtasks").select("*").eq("task_id", taskId).order("position"),
    supabase.from("comments").select("id", { count: "exact", head: true }).eq("task_id", taskId),
  ]);
  if (subtasksResult.error) fail(subtasksResult.error);
  if (commentsResult.error) fail(commentsResult.error);

  return {
    ...task,
    subtasks: subtasksResult.data,
    comments_count: commentsResult.count ?? 0,
  };
};

export const updateTask = async (
  accessToken: string,
  taskId: string,
  input: UpdateTaskInput
) => {
  const { data, error } = await createUserSupabaseClient(accessToken)
    .from("tasks")
    .update(input)
    .eq("id", taskId)
    .select("*")
    .single();
  if (error) fail(error);
  return data;
};

export const moveTask = async (
  accessToken: string,
  taskId: string,
  input: MoveTaskInput
) => {
  // A single UPDATE changes both Kanban fields together and triggers one row update.
  const { data, error } = await createUserSupabaseClient(accessToken)
    .from("tasks")
    .update({ status: input.status, position: input.position })
    .eq("id", taskId)
    .select("*")
    .single();
  if (error) fail(error);
  return data;
};

export const deleteTask = async (accessToken: string, taskId: string) => {
  const { data, error } = await createUserSupabaseClient(accessToken)
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .select("*")
    .single();
  if (error) fail(error);
  return data;
};
