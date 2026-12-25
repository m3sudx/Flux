import {Router} from "express";
import { projectTasksRouter, taskRouter } from "../tasks/tasks.routes";
import { subtasksRouter } from "../subtasks/subtasks.routes";
import { workspacesRouter ,invitationsRouter} from "../workspaces/workspaces.routes";
import { aiRouter } from "../ai/ai.routes";
import { projectsRouter, workspaceProjectsRouter } from "../projects/projects.routes";
import { commentsRouter } from "../comments/comments.routes";
import profilesRoutes from "../profiles/profiles.routes";

const router = Router();

router.use("/workspaces",workspacesRouter);
router.use("/profiles", profilesRoutes);
router.use("/workspaces", workspaceProjectsRouter);
router.use("/workspaces/:workspaceId/tasks/:taskId",commentsRouter)
router.use("/invitations",invitationsRouter);
router.use("/projects",projectsRouter)
router.use("/projects/:projectId/tasks", projectTasksRouter);
router.use("/tasks", taskRouter);
router.use("/workspaces/:workspaceId/tasks/:taskId/subtasks", subtasksRouter);
router.use("/workspaces/:workspaceId",aiRouter);

export default router;
