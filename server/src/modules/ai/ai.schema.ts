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

export type DraftTaskInput = z.infer<typeof draftTaskSchema>["body"];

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

export type BreakdownTaskInput = z.infer<typeof breakdownTaskSchema>["body"];

export interface BreakdownSubtaskItem {
  title: string;
  estimated_minutes: number;
}

export interface BreakdownTaskResult {
  subtasks: BreakdownSubtaskItem[];
}