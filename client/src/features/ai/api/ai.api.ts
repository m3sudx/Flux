import { apiClient } from "@/lib/api-client";
import type {
  AiGeneratedTaskPreview,
  AiGenerationType,
  AiHistoryItem,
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
  response?: string;
  output?: string;
  result?: unknown;
  tasks_preview?: unknown;
  tasks?: unknown;
  model?: string | null;
  model_name?: string | null;
  created_at?: string;
  actor?: RawActorShape | RawActorShape[] | null;
  profiles?: RawActorShape | RawActorShape[] | null;
  profile?: RawActorShape | RawActorShape[] | null;
  user?: RawActorShape | RawActorShape[] | null;
}

function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function normalizeTasksPreview(raw: RawAiHistoryRow): AiGeneratedTaskPreview[] {
  const resultObj =
    raw.result && typeof raw.result === "object"
      ? (raw.result as Record<string, unknown>)
      : null;

  const candidate =
    raw.tasks_preview ?? raw.tasks ?? resultObj?.tasks ?? null;

  if (!Array.isArray(candidate)) return [];

  return candidate
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object"
    )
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

function normalizeResponseText(raw: RawAiHistoryRow): string {
  const directText =
    raw.response_text ?? raw.output_text ?? raw.response ?? raw.output;

  if (typeof directText === "string") {
    return directText;
  }

  if (typeof raw.result === "string") {
    return raw.result;
  }

  if (raw.result && typeof raw.result === "object") {
    const resultObj = raw.result as Record<string, unknown>;
    if (typeof resultObj.text === "string") return resultObj.text;
    if (typeof resultObj.summary === "string") return resultObj.summary;
    return JSON.stringify(raw.result, null, 2);
  }

  return "";
}

function normalizeAiHistoryItem(raw: RawAiHistoryRow): AiHistoryItem {
  const actorSource =
    unwrapSingle(raw.actor) ??
    unwrapSingle(raw.profiles) ??
    unwrapSingle(raw.profile) ??
    unwrapSingle(raw.user);

  const userId = raw.user_id ?? raw.created_by ?? actorSource?.id ?? "";

  return {
    id: raw.id,
    workspace_id: raw.workspace_id,
    user_id: userId,
    project_id: raw.project_id ?? null,
    type: raw.type ?? raw.action_type ?? raw.generation_type ?? "draft",
    prompt: raw.prompt ?? raw.input_prompt ?? raw.input ?? "",
    response_text: normalizeResponseText(raw),
    tasks_preview: normalizeTasksPreview(raw),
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

export async function getWorkspaceAiHistory(
  workspaceId: string
): Promise<AiHistoryItem[]> {
  const data = await apiClient.get<RawAiHistoryRow[]>(
    `/workspaces/${workspaceId}/ai-history`
  );

  if (!Array.isArray(data)) return [];
  return data.map(normalizeAiHistoryItem);
}