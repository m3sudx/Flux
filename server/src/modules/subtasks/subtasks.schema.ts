import { z } from "zod";

const uuid = z.uuid();

const parentParams = {
  workspaceId: uuid,
  taskId: uuid,
};

export const listSubtasksSchema = z.object({
  params: z.object(parentParams),
});

export const createSubtaskSchema = z.object({
  params: z.object(parentParams),
  body: z.object({
    title: z.string().trim().min(1).max(500),
    position: z.number().finite().optional(),
  }).strict(),
});

export const updateSubtaskSchema = z.object({
  params: z.object({ ...parentParams, subtaskId: uuid }),
  body: z.object({
    title: z.string().trim().min(1).max(500).optional(),
    is_completed: z.boolean().optional(),
    position: z.number().finite().optional(),
  }).strict().refine((body) => Object.keys(body).length > 0, {
    message: "At least one editable subtask field must be provided",
  }),
});

export const deleteSubtaskSchema = z.object({
  params: z.object({ ...parentParams, subtaskId: uuid }),
});

export type CreateSubtaskInput = z.infer<typeof createSubtaskSchema>["body"];
export type UpdateSubtaskInput = z.infer<typeof updateSubtaskSchema>["body"];
