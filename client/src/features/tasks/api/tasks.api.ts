import { apiClient } from "@/lib/api-client";
import type {
  CreateSubtaskDto,
  CreateTaskDto,
  Task,
  TaskAssignee,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
  UpdateSubtaskDto,
  UpdateTaskDto,
} from "../types/task.types";

const VALID_STATUSES = new Set<TaskStatus>([
  "todo",
  "in_progress",
  "in_review",
  "done",
]);

const VALID_PRIORITIES = new Set<TaskPriority>([
  "low",
  "medium",
  "high",
  "urgent",
]);

function normalizeStatus(raw: unknown): TaskStatus {
  if (typeof raw === "string" && VALID_STATUSES.has(raw as TaskStatus)) {
    return raw as TaskStatus;
  }
  return "todo";
}

function normalizePriority(raw: unknown): TaskPriority {
  if (typeof raw === "string" && VALID_PRIORITIES.has(raw as TaskPriority)) {
    return raw as TaskPriority;
  }
  return "medium";
}

function normalizeAssignee(raw: Record<string, unknown>): TaskAssignee | null {
  const candidate =
    (raw.assignee as Record<string, unknown> | null | undefined) ??
    (raw.profiles as Record<string, unknown> | null | undefined);

  if (!candidate || typeof candidate !== "object") {
    return null;
  }

  const id = typeof candidate.id === "string" ? candidate.id : null;
  const email = typeof candidate.email === "string" ? candidate.email : "";
  if (!id) return null;

  return {
    id,
    full_name:
      typeof candidate.full_name === "string" ? candidate.full_name : null,
    email,
    avatar_url:
      typeof candidate.avatar_url === "string" ? candidate.avatar_url : null,
  };
}

function normalizeTask(input: unknown): Task {
  const raw = (input ?? {}) as Record<string, unknown>;
  const assignee = normalizeAssignee(raw);
  const assigneeId =
    typeof raw.assignee_id === "string"
      ? raw.assignee_id
      : assignee?.id ?? null;

  return {
    id: String(raw.id ?? ""),
    project_id: String(raw.project_id ?? ""),
    workspace_id: String(raw.workspace_id ?? ""),
    title: String(raw.title ?? ""),
    description: typeof raw.description === "string" ? raw.description : null,
    status: normalizeStatus(raw.status),
    priority: normalizePriority(raw.priority),
    position: typeof raw.position === "number" ? raw.position : 0,
    assignee_id: assigneeId,
    due_date: typeof raw.due_date === "string" ? raw.due_date : null,
    created_by:
      typeof raw.created_by === "string"
        ? raw.created_by
        : typeof raw.creator_id === "string"
          ? raw.creator_id
          : null,
    created_at: String(raw.created_at ?? new Date().toISOString()),
    updated_at: String(
      raw.updated_at ?? raw.created_at ?? new Date().toISOString()
    ),
    assignee,
    subtask_count:
      typeof raw.subtask_count === "number" ? raw.subtask_count : undefined,
    completed_subtask_count:
      typeof raw.completed_subtask_count === "number"
        ? raw.completed_subtask_count
        : undefined,
  };
}

/**
 * Converts an HTML date input value ("YYYY-MM-DD") or ISO string into
 * an ISO-8601 datetime string accepted by the backend Zod schema.
 */
export function toIsoDateOrNull(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T00:00:00.000Z`;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export async function getProjectTasks(projectId: string): Promise<Task[]> {
  const payload = await apiClient.get<Task[] | { tasks?: unknown[] }>(
    `/projects/${projectId}/tasks`
  );
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.tasks)
      ? payload.tasks
      : [];

  return rawList.map(normalizeTask);
}

export async function createTask(
  projectId: string,
  dto: CreateTaskDto
): Promise<Task> {
  const body: Record<string, unknown> = {
    title: dto.title.trim(),
  };

  if (dto.description !== undefined) {
    body.description = dto.description ? dto.description.trim() : null;
  }
  if (dto.priority !== undefined) {
    body.priority = dto.priority;
  }
  if (dto.assignee_id !== undefined) {
    body.assignee_id = dto.assignee_id || null;
  }
  if (dto.due_date !== undefined) {
    body.due_date = toIsoDateOrNull(dto.due_date);
  }

  const createdRaw = await apiClient.post<unknown>(
    `/projects/${projectId}/tasks`,
    body
  );
  const created = normalizeTask(createdRaw);

  // Server POST /projects/:projectId/tasks uses .strict() without status/position.
  // If a target column status was selected, persist it via PATCH /tasks/:taskId/move.
  const desiredStatus = dto.status ?? "todo";
  if (desiredStatus !== created.status) {
    const movedRaw = await apiClient.patch<unknown>(
      `/tasks/${created.id}/move`,
      {
        status: desiredStatus,
        position: created.position ?? 0,
      }
    );
    return normalizeTask(movedRaw);
  }

  return created;
}

export async function updateTask(
  taskId: string,
  dto: UpdateTaskDto
): Promise<Task> {
  const fieldPatch: Record<string, unknown> = {};
  if (dto.title !== undefined) fieldPatch.title = dto.title.trim();
  if (dto.description !== undefined) {
    fieldPatch.description = dto.description ? dto.description.trim() : null;
  }
  if (dto.priority !== undefined) fieldPatch.priority = dto.priority;
  if (dto.assignee_id !== undefined) {
    fieldPatch.assignee_id = dto.assignee_id || null;
  }
  if (dto.due_date !== undefined) {
    fieldPatch.due_date = toIsoDateOrNull(dto.due_date);
  }

  const hasFieldPatch = Object.keys(fieldPatch).length > 0;
  const hasMovePatch = dto.status !== undefined || dto.position !== undefined;

  let latest: unknown = null;

  if (hasFieldPatch) {
    latest = await apiClient.patch<unknown>(`/tasks/${taskId}`, fieldPatch);
  }

  if (hasMovePatch) {
    const moveBody = {
      status: dto.status ?? (latest ? normalizeTask(latest).status : "todo"),
      position:
        dto.position ?? (latest ? normalizeTask(latest).position : 0),
    };
    latest = await apiClient.patch<unknown>(`/tasks/${taskId}/move`, moveBody);
  }

  return normalizeTask(latest);
}

export async function deleteTask(taskId: string): Promise<void> {
  await apiClient.delete<void>(`/tasks/${taskId}`);
}

function normalizeSubtask(input: unknown): TaskSubtask {
  const raw = (input ?? {}) as Record<string, unknown>;
  return {
    id: String(raw.id ?? ""),
    task_id: String(raw.task_id ?? ""),
    title: String(raw.title ?? ""),
    is_completed: Boolean(raw.is_completed),
    position: typeof raw.position === "number" ? raw.position : 0,
    created_at: String(raw.created_at ?? new Date().toISOString()),
  };
}

export async function getTaskSubtasks(
  workspaceId: string,
  taskId: string
): Promise<TaskSubtask[]> {
  const payload = await apiClient.get<TaskSubtask[]>(
    `/workspaces/${workspaceId}/tasks/${taskId}/subtasks`
  );
  return Array.isArray(payload) ? payload.map(normalizeSubtask) : [];
}

export async function createSubtask(
  workspaceId: string,
  taskId: string,
  dto: CreateSubtaskDto
): Promise<TaskSubtask> {
  const body: CreateSubtaskDto = {
    title: dto.title.trim(),
    ...(dto.position !== undefined ? { position: dto.position } : {}),
  };
  const created = await apiClient.post<unknown>(
    `/workspaces/${workspaceId}/tasks/${taskId}/subtasks`,
    body
  );
  return normalizeSubtask(created);
}

export async function updateSubtask(
  workspaceId: string,
  taskId: string,
  subtaskId: string,
  dto: UpdateSubtaskDto
): Promise<TaskSubtask> {
  const body: UpdateSubtaskDto = {
    ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
    ...(dto.is_completed !== undefined
      ? { is_completed: dto.is_completed }
      : {}),
    ...(dto.position !== undefined ? { position: dto.position } : {}),
  };
  const updated = await apiClient.patch<unknown>(
    `/workspaces/${workspaceId}/tasks/${taskId}/subtasks/${subtaskId}`,
    body
  );
  return normalizeSubtask(updated);
}

export async function deleteSubtask(
  workspaceId: string,
  taskId: string,
  subtaskId: string
): Promise<void> {
  await apiClient.delete<void>(
    `/workspaces/${workspaceId}/tasks/${taskId}/subtasks/${subtaskId}`
  );
}
