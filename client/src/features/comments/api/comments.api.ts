import { apiClient } from "@/lib/api-client";
import type {
  CreateCommentDto,
  TaskComment,
  UpdateCommentDto,
} from "../types/comment.types";

const COMMENT_ENDPOINTS = {
  byTask: (workspaceId: string, taskId: string) =>
    `/workspaces/${workspaceId}/tasks/${taskId}/comments`,
  byId: (workspaceId: string, taskId: string, commentId: string) =>
    `/workspaces/${workspaceId}/tasks/${taskId}/comments/${commentId}`,
};

interface RawAuthorShape {
  id?: string;
  full_name?: string | null;
  email?: string;
  avatar_url?: string | null;
}

interface RawCommentRow {
  id: string;
  task_id: string;
  user_id?: string;
  author_id?: string;
  created_by?: string;
  content?: string;
  body?: string;
  created_at?: string;
  updated_at?: string;
  author?: RawAuthorShape | RawAuthorShape[] | null;
  profile?: RawAuthorShape | RawAuthorShape[] | null;
  profiles?: RawAuthorShape | RawAuthorShape[] | null;
  user?: RawAuthorShape | RawAuthorShape[] | null;
}

interface WrappedCommentsPayload {
  comments?: RawCommentRow[];
}

interface WrappedCommentPayload {
  comment?: RawCommentRow;
}

function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function unwrapComment(
  payload: RawCommentRow | WrappedCommentPayload
): RawCommentRow {
  if ("comment" in payload && payload.comment) {
    return payload.comment;
  }
  return payload as RawCommentRow;
}

function normalizeComment(raw: RawCommentRow): TaskComment {
  const authorSource =
    unwrapSingle(raw.author) ??
    unwrapSingle(raw.profiles) ??
    unwrapSingle(raw.profile) ??
    unwrapSingle(raw.user);

  const userId =
    raw.user_id ?? raw.author_id ?? raw.created_by ?? authorSource?.id ?? "";
  const createdAt = raw.created_at ?? new Date().toISOString();

  return {
    id: raw.id,
    task_id: raw.task_id,
    user_id: userId,
    content: raw.content ?? raw.body ?? "",
    created_at: createdAt,
    updated_at: raw.updated_at ?? createdAt,
    author: {
      id: authorSource?.id ?? userId,
      full_name: authorSource?.full_name ?? null,
      email: authorSource?.email ?? "",
      avatar_url: authorSource?.avatar_url ?? null,
    },
  };
}

export async function getTaskComments(
  workspaceId: string,
  taskId: string
): Promise<TaskComment[]> {
  const data = await apiClient.get<RawCommentRow[] | WrappedCommentsPayload>(
    COMMENT_ENDPOINTS.byTask(workspaceId, taskId)
  );

  const rows = Array.isArray(data) ? data : (data?.comments ?? []);

  return rows
    .map(normalizeComment)
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
}

export async function createComment(
  workspaceId: string,
  taskId: string,
  dto: CreateCommentDto
): Promise<TaskComment> {
  const data = await apiClient.post<RawCommentRow | WrappedCommentPayload>(
    COMMENT_ENDPOINTS.byTask(workspaceId, taskId),
    { body: dto.content }
  );
  return normalizeComment(unwrapComment(data));
}

export async function updateComment(
  workspaceId: string,
  taskId: string,
  commentId: string,
  dto: UpdateCommentDto
): Promise<TaskComment> {
  const data = await apiClient.patch<RawCommentRow | WrappedCommentPayload>(
    COMMENT_ENDPOINTS.byId(workspaceId, taskId, commentId),
    { body: dto.content }
  );
  return normalizeComment(unwrapComment(data));
}

export async function deleteComment(
  workspaceId: string,
  taskId: string,
  commentId: string
): Promise<void> {
  await apiClient.delete(
    COMMENT_ENDPOINTS.byId(workspaceId, taskId, commentId)
  );
}