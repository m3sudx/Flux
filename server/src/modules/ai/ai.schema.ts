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