import { z } from "zod";

export const draftTaskSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
  body: z.object({
    project_id: z.uuid("Invalid project ID"),
    prompt: z
      .string()
      .trim()
      .min(5, "Prompt must be at least 5 characters")
      .max(2000, "Prompt must be at most 2000 characters"),
    projectContext: z
      .string()
      .trim()
      .max(2000, "Project context must be at most 2000 characters")
      .optional(),
  }),
});


export interface DraftTaskResult {
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "urgent";
  suggested_subtasks: string[];
}

export const breakdownTaskSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
  body: z
    .object({
      project_id: z.uuid("Invalid project ID"),
      task_id: z.uuid("Invalid task ID").optional(),
      title: z
        .string()
        .trim()
        .min(3, "Task title must be at least 3 characters")
        .max(300, "Task title must be at most 300 characters")
        .optional(),
      description: z
        .string()
        .trim()
        .max(5000, "Task description must be at most 5000 characters")
        .optional(),
    })
    .refine((data) => Boolean(data.task_id || data.title), {
      message: "Either task_id or title is required",
      path: ["title"],
    }),
});

//ai summerization schema
export const summarizeSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
  body: z
    .object({
      project_id: z.uuid("Invalid project ID"),
      task_id: z.uuid("Invalid task ID").optional(),
      content: z
        .string()
        .trim()
        .min(10, "Content must be at least 10 characters")
        .max(10000, "Content must be at most 10000 characters")
        .optional(),
    })
    .refine((data) => Boolean(data.task_id || data.content), {
      message: "Either task_id or content is required",
      path: ["content"],
    }),
});

// history of ai assistant 

export const listGenerationsSchema = z.object({
  params: z.object({
    workspaceId: z.uuid("Invalid workspace ID"),
  }),
  query: z.object({
    project_id: z.uuid("Invalid project ID").optional(),
    action_type: z.enum(["draft_task", "breakdown", "summarize"]).optional(),
    limit: z.coerce
      .number()
      .int()
      .min(1, "Limit must be at least 1")
      .max(100, "Limit must be at most 100")
      .optional(),
    offset: z.coerce
      .number()
      .int()
      .min(0, "Offset must be at least 0")
      .optional(),
  }),
});

export interface ListGenerationsQuery {
  project_id?: string;
  action_type?: "draft_task" | "breakdown" | "summarize";
  limit?: number;
  offset?: number;
}

export type SummarizeInput = z.infer<typeof summarizeSchema>["body"];

export interface SummarizeResult {
  summary: string;
  key_decisions: string[];
  blockers: string[];
  next_steps: string[];
}

export type DraftTaskInput = z.infer<typeof draftTaskSchema>["body"];
export type BreakdownTaskInput = z.infer<typeof breakdownTaskSchema>["body"];

export interface BreakdownSubtaskItem {
  title: string;
  estimated_minutes: number;
}

export interface BreakdownTaskResult {
  subtasks: BreakdownSubtaskItem[];
}