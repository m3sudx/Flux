import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { projectsController } from "./projects.controller";
import {
  createProjectSchema,
  projectParamsSchema,
  updateProjectSchema,
  workspaceProjectParamsSchema,
} from "./projects.schema";

export const workspaceProjectsRouter = Router();
workspaceProjectsRouter.use(requireAuth);
workspaceProjectsRouter.get(
  "/:workspaceId/projects",
  validate(workspaceProjectParamsSchema),
  projectsController.listByWorkspace,
);
workspaceProjectsRouter.post(
  "/:workspaceId/projects",
  validate(createProjectSchema),
  projectsController.create,
);

export const projectsRouter = Router();
projectsRouter.use(requireAuth);
projectsRouter.get("/:projectId", validate(projectParamsSchema), projectsController.getById);
projectsRouter.patch("/:projectId", validate(updateProjectSchema), projectsController.update);
projectsRouter.delete("/:projectId", validate(projectParamsSchema), projectsController.remove);
