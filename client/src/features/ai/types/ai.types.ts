export type AiGenerationType =
  | "task_breakdown"
  | "draft"
  | "summary"
  | (string & {});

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
  tasks_preview: AiGeneratedTaskPreview[];
  model: string | null;
  created_at: string;
  actor: AiHistoryActor;
}


export type AiHistoryTypeFilter = "all" | "task_breakdown" | "draft";