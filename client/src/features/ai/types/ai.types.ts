export type AiGenerationType =
  | "breakdown"
  | "draft"
  | "summary"
  | (string & {});

export interface AiSubtask {
  title: string;
  estimated_minutes: number;
}

export interface EditableAiSubtask extends AiSubtask {
  id: string;
  selected: boolean;
}

export interface AiGeneratedTaskPreview {
  title: string;
  description?: string | null;
  priority?: string | null;
  estimated_points?: number | null;
}

export interface AiHistoryActor {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
}

export interface AiHistoryItem {
  id: string;
  workspace_id: string;
  user_id: string;
  project_id: string | null;
  type: AiGenerationType;
  prompt: string;
  response_text: string;
  subtasks: AiSubtask[];
  tasks_preview: AiGeneratedTaskPreview[];
  tokens_used: number | null;
  model: string | null;
  created_at: string;
  actor: AiHistoryActor;
}

export type AiHistoryTypeFilter = "all" | "breakdown" | "draft";

export interface BreakdownTaskInput {
  project_id: string;
  task_id?: string;
  title?: string;
  description?: string;
}

export interface BreakdownGenerationMeta {
  id: string;
  workspace_id: string;
  project_id: string | null;
  action_type: AiGenerationType;
  tokens_used: number | null;
  created_at: string;
}

export interface BreakdownTaskResponse {
  generation: BreakdownGenerationMeta;
  breakdown: {
    subtasks: AiSubtask[];
  };
}