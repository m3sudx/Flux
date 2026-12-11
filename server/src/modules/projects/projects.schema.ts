import { z } from "zod";

export const projectStatusSchema = z.enum([
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
]);

export const workspaceProjectParamsSchema = z.object({
  params: z.object({ workspaceId: z.uuid("Invalid workspace ID") }),
});

export const projectParamsSchema = z.object({
  params: z.object({ projectId: z.uuid("Invalid project ID") }),
});

export const createProjectSchema = z.object({
  params: z.object({ workspaceId: z.uuid("Invalid workspace ID") }),
  body: z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    description: z.string().trim().max(2000).nullable().optional(),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({ projectId: z.uuid("Invalid project ID") }),
  body: z
    .object({
      name: z.string().trim().min(1, "Name cannot be empty").max(100).optional(),
      description: z.string().trim().max(2000).nullable().optional(),
      status: projectStatusSchema.optional(),
    })
    .refine((input) => Object.keys(input).length > 0, {
      message: "At least one field must be provided",
    }),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>["body"];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>["body"];
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
