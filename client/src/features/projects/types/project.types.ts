export type ProjectStatus =
  | "backlog"
  | "todo"
  | "in_progress"
  | "in_review"
  | "done";

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  created_by: string | null;
  created_at: string;
  color?: string;
}

export interface CreateProjectDto {
  name: string;
  description?: string | null;
  color?: string;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string | null;
  status?: ProjectStatus;
}

export const PROJECT_ACCENT_SWATCHES = [
  { label: "Flux Orange", value: "#FF6B00" },
  { label: "Sky Blue", value: "#38BDF8" },
  { label: "Emerald Green", value: "#10B981" },
  { label: "Amber Gold", value: "#F59E0B" },
  { label: "Purple", value: "#A855F7" },
  { label: "Rose", value: "#F43F5E" },
] as const;

const PROJECT_COLOR_STORAGE_KEY = "flux_project_colors";

export function saveProjectAccentColor(projectId: string, color: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(PROJECT_COLOR_STORAGE_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[projectId] = color;
    window.localStorage.setItem(PROJECT_COLOR_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function getProjectAccentColor(projectId: string, explicitColor?: string): string {
  if (explicitColor) return explicitColor;

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(PROJECT_COLOR_STORAGE_KEY);
      if (raw) {
        const map: Record<string, string> = JSON.parse(raw);
        if (map[projectId]) return map[projectId];
      }
    } catch {
      // Ignore storage errors
    }
  }

  let hash = 0;
  for (let i = 0; i < projectId.length; i += 1) {
    hash = (hash * 31 + projectId.charCodeAt(i)) >>> 0;
  }
  return PROJECT_ACCENT_SWATCHES[hash % PROJECT_ACCENT_SWATCHES.length].value;
}
