import { z } from "zod";

const taskParamsSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID"),
  taskId: z.uuid("Invalid task ID"),
});

const commentParamsSchema = taskParamsSchema.extend({
  commentId: z.uuid("Invalid comment ID"),
});

const commentBodySchema = z
  .string()
  .trim()
  .min(1, "Comment body cannot be empty")
  .max(5000, "Comment body must be at most 5000 characters");

export const createCommentSchema = z.object({
  params: taskParamsSchema,
  body: z.object({
    body: commentBodySchema,
  }),
});

export const listCommentsSchema = z.object({
  params: taskParamsSchema,
});

export const updateCommentSchema = z.object({
  params: commentParamsSchema,
  body: z.object({
    body: commentBodySchema,
  }),
});

export const deleteCommentSchema = z.object({
  params: commentParamsSchema,
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>["body"];
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>["body"];