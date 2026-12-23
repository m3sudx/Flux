export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface TaskAssignee {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
}

export interface Task {
  id: string;
  project_id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  assignee_id: string | null;
  due_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  assignee: TaskAssignee | null;
  subtask_count?: number;
  completed_subtask_count?: number;
}

export interface TaskSubtask {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  position: number;
  created_at: string;
}

export interface CreateSubtaskDto {
  title: string;
  position?: number;
}

export interface UpdateSubtaskDto {
  title?: string;
  is_completed?: boolean;
  position?: number;
}

export interface CreateTaskDto {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: string | null;
  due_date?: string | null;
}

export type UpdateTaskDto = Partial<CreateTaskDto> & {
  position?: number;
};

export interface TaskFilters {
  search: string;
  priority: TaskPriority | "all";
  assigneeId: string; // "all" | "unassigned" | user UUID
}

export type TaskViewMode = "board" | "list";

export interface TaskColumnConfig {
  id: TaskStatus;
  label: string;
  dotClass: string;
}

export const TASK_COLUMNS: TaskColumnConfig[] = [
  { id: "todo", label: "To Do", dotClass: "bg-[#A1A1AA]" },
  { id: "in_progress", label: "In Progress", dotClass: "bg-[#FF6B00]" },
  { id: "in_review", label: "In Review", dotClass: "bg-[#38BDF8]" },
  { id: "done", label: "Done", dotClass: "bg-[#10B981]" },
];

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; badgeClass: string }
> = {
  urgent: {
    label: "URGENT",
    badgeClass: "bg-[#2D1219] text-[#FDA4AF] border-[#F43F5E]/30",
  },
  high: {
    label: "HIGH",
    badgeClass: "bg-[#2A1609] text-[#FF8C52] border-[#FF6B00]/30",
  },
  medium: {
    label: "MEDIUM",
    badgeClass: "bg-[#2B1D0E] text-[#FCD34D] border-[#F59E0B]/30",
  },
  low: {
    label: "LOW",
    badgeClass: "bg-[#1E2025] text-[#CBD5E1] border-[#27272A]",
  },
};
