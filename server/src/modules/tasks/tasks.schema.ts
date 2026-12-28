import { z } from "zod";

const uuid = z.uuid();
const taskStatus = z.enum(["backlog", "todo", "in_progress", "in_review", "done"]);
const taskPriority = z.enum(["low", "medium", "high", "urgent"]);
const nullableDate = z.union([z.iso.datetime(), z.null()]);

export const listTasksSchema = z.object({
  params: z.object({ projectId: uuid }),
  query: z.object({
    status: taskStatus.optional(),
    priority: taskPriority.optional(),
    assigneeId: z.union([uuid, z.literal("unassigned")]).optional(),
  }).strict(),
});

export const createTaskSchema = z.object({
  params: z.object({ projectId: uuid }),
  body: z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(10000).nullable().optional(),
    priority: taskPriority.optional(),
    due_date: z.iso.datetime({ message: "Due date and time is required" }),
    assignee_id: uuid.nullable().optional(),
  }).strict(),
});

export const taskIdSchema = z.object({ params: z.object({ taskId: uuid }) });

export const updateTaskSchema = z.object({
  params: z.object({ taskId: uuid }),
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(10000).nullable().optional(),
    priority: taskPriority.optional(),
    due_date: nullableDate.optional(),
    assignee_id: uuid.nullable().optional(),
  }).strict().refine((body) => Object.keys(body).length > 0, {
    message: "At least one editable task field must be provided",
  }),
});

export const moveTaskSchema = z.object({
  params: z.object({ taskId: uuid }),
  body: z.object({
    status: taskStatus,
    position: z.number().finite(),
  }).strict(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>["body"];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>["body"];
export type MoveTaskInput = z.infer<typeof moveTaskSchema>["body"];
export type TaskFilters = z.infer<typeof listTasksSchema>["query"];
