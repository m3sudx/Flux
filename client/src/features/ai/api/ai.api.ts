import { apiClient } from "@/lib/api-client";
import type {
  AiGeneratedTaskPreview,
  AiGenerationType,
  AiHistoryItem,
  AiSubtask,
  BreakdownTaskInput,
  BreakdownTaskResponse,
} from "../types/ai.types";

interface RawActorShape {
  id?: string;
  full_name?: string | null;
  email?: string;
  avatar_url?: string | null;
}

interface RawAiHistoryRow {
  id: string;
  workspace_id: string;
  user_id?: string;
  created_by?: string;
  project_id?: string | null;
  type?: AiGenerationType;
  action_type?: AiGenerationType;
  generation_type?: AiGenerationType;
  prompt?: string;
  input_prompt?: string;
  input?: string;
  response_text?: string;
  output_text?: string;
  response?: unknown;
  output?: unknown;
  result?: unknown;
  tasks_preview?: unknown;
  tasks?: unknown;
  tokens_used?: number | null;
  model?: string | null;
  model_name?: string | null;
  created_at?: string;
  actor?: RawActorShape | RawActorShape[] | null;
  profiles?: RawActorShape | RawActorShape[] | null;
  profile?: RawActorShape | RawActorShape[] | null;
  user?: RawActorShape | RawActorShape[] | null;
}

interface PaginatedAiHistoryPayload {
  generations?: RawAiHistoryRow[];
  pagination?: {
    total: number;
    limit: number;
    offset: number;
  };
}


import type {
  DraftTaskInput,
  DraftTaskPriority,
  DraftTaskResponse,
  DraftTaskResult,
} from "../types/ai.types";


function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function normalizeSubtasks(raw: RawAiHistoryRow): AiSubtask[] {
  const responseObj = asRecord(raw.response) ?? asRecord(raw.result);
  const candidate = responseObj?.subtasks;

  if (!Array.isArray(candidate)) return [];

  return candidate
    .map(asRecord)
    .filter((item): item is Record<string, unknown> => item !== null)
    .map((item) => ({
      title: String(item.title ?? "Untitled subtask"),
      estimated_minutes:
        typeof item.estimated_minutes === "number" &&
        Number.isFinite(item.estimated_minutes)
          ? item.estimated_minutes
          : 0,
    }));
}

function normalizeTasksPreview(raw: RawAiHistoryRow): AiGeneratedTaskPreview[] {
  const resultObj = asRecord(raw.result) ?? asRecord(raw.response);
  const candidate = raw.tasks_preview ?? raw.tasks ?? resultObj?.tasks ?? null;

  if (!Array.isArray(candidate)) return [];

  return candidate
    .map(asRecord)
    .filter((item): item is Record<string, unknown> => item !== null)
    .map((item) => ({
      title: String(item.title ?? "Untitled Task"),
      description:
        typeof item.description === "string" ? item.description : null,
      priority: typeof item.priority === "string" ? item.priority : null,
      estimated_points:
        typeof item.estimated_points === "number"
          ? item.estimated_points
          : null,
    }));
}

function normalizeResponseText(
  raw: RawAiHistoryRow,
  subtasks: AiSubtask[]
): string {
  const directText = raw.response_text ?? raw.output_text ?? raw.output;
  if (typeof directText === "string") return directText;
  if (typeof raw.response === "string") return raw.response;
  if (typeof raw.result === "string") return raw.result;

  const obj = asRecord(raw.response) ?? asRecord(raw.result);
  if (!obj) return "";

  if (typeof obj.text === "string") return obj.text;
  if (typeof obj.summary === "string") return obj.summary;
  if (typeof obj.description === "string") return obj.description;

  // Structured breakdown responses render via `subtasks` instead of raw JSON
  if (subtasks.length > 0) return "";

  return JSON.stringify(obj, null, 2);
}

function normalizeAiHistoryItem(raw: RawAiHistoryRow): AiHistoryItem {
  const actorSource =
    unwrapSingle(raw.actor) ??
    unwrapSingle(raw.profiles) ??
    unwrapSingle(raw.profile) ??
    unwrapSingle(raw.user);

  const userId = raw.user_id ?? raw.created_by ?? actorSource?.id ?? "";
  const subtasks = normalizeSubtasks(raw);

  return {
    id: raw.id,
    workspace_id: raw.workspace_id,
    user_id: userId,
    project_id: raw.project_id ?? null,
    type: raw.action_type ?? raw.type ?? raw.generation_type ?? "draft",
    prompt: raw.prompt ?? raw.input_prompt ?? raw.input ?? "",
    response_text: normalizeResponseText(raw, subtasks),
    subtasks,
    tasks_preview: normalizeTasksPreview(raw),
    tokens_used:
      typeof raw.tokens_used === "number" ? raw.tokens_used : null,
    model: raw.model ?? raw.model_name ?? null,
    created_at: raw.created_at ?? new Date().toISOString(),
    actor: {
      id: actorSource?.id ?? userId,
      full_name: actorSource?.full_name ?? null,
      email: actorSource?.email ?? "member@flux.app",
      avatar_url: actorSource?.avatar_url ?? null,
    },
  };
}

export function formatEstimatedMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0m";
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const hours = Math.floor(totalMinutes / 60);
  const remainder = totalMinutes % 60;
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

export async function getWorkspaceAiHistory(
  workspaceId: string
): Promise<AiHistoryItem[]> {
  const data = await apiClient.get<
    RawAiHistoryRow[] | PaginatedAiHistoryPayload
  >(`/workspaces/${workspaceId}/ai-history`);

  const rows = Array.isArray(data) ? data : (data?.generations ?? []);
  return rows.map(normalizeAiHistoryItem);
}

export async function breakdownTask(
  workspaceId: string,
  input: BreakdownTaskInput
): Promise<BreakdownTaskResponse> {
  return apiClient.post<BreakdownTaskResponse>(
    `/workspaces/${workspaceId}/ai/breakdown`,
    input
  );
}

//ai draft task


const DRAFT_TASK_PATH = (workspaceId: string) =>
  `/workspaces/${workspaceId}/ai/draft`;

const VALID_PRIORITIES = new Set<DraftTaskPriority>([
  "low",
  "medium",
  "high",
  "urgent",
]);

interface RawDraftPayload {
  generation?: DraftTaskResponse["generation"];
  draft?: Partial<DraftTaskResult>;
  result?: Partial<DraftTaskResult>;
  title?: string;
  description?: string;
  priority?: string;
  suggested_subtasks?: unknown;
}

function normalizeDraftResult(
  raw: RawDraftPayload | Partial<DraftTaskResult> | undefined
): DraftTaskResult {
  const rawPriority = raw?.priority;
  const priority: DraftTaskPriority =
    rawPriority && VALID_PRIORITIES.has(rawPriority as DraftTaskPriority)
      ? (rawPriority as DraftTaskPriority)
      : "medium";

  const rawSubtasks = Array.isArray(raw?.suggested_subtasks)
    ? raw.suggested_subtasks
    : [];

  const suggested_subtasks = rawSubtasks
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return {
    title: typeof raw?.title === "string" ? raw.title.trim() : "",
    description:
      typeof raw?.description === "string" ? raw.description.trim() : "",
    priority,
    suggested_subtasks,
  };
}

export async function draftTask(
  workspaceId: string,
  input: DraftTaskInput
): Promise<DraftTaskResponse> {
  const trimmedContext = input.projectContext?.trim().slice(0, 2000);

  const payload: DraftTaskInput = {
    project_id: input.project_id,
    prompt: input.prompt.trim(),
    ...(trimmedContext ? { projectContext: trimmedContext } : {}),
  };

  const data = await apiClient.post<RawDraftPayload>(
    DRAFT_TASK_PATH(workspaceId),
    payload
  );

  const rawDraft = data?.draft ?? data?.result ?? data;

  return {
    generation: data?.generation ?? null,
    draft: normalizeDraftResult(rawDraft),
  };
}