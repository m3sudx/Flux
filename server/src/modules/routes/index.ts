import {Router} from "express";
import { projectTasksRouter, taskRouter } from "../tasks/tasks.routes";
import { subtasksRouter } from "../subtasks/subtasks.routes";
import { workspacesRouter ,invitationsRouter} from "../workspaces/workspaces.routes";

const router = Router();

//api register routes here
//example: router.use("/users", userRoutes);
router.use("/workspaces",workspacesRouter);
router.use("/invitations",invitationsRouter);
router.use("/projects/:projectId/tasks", projectTasksRouter);
router.use("/tasks", taskRouter);
router.use("/workspaces/:workspaceId/tasks/:taskId/subtasks", subtasksRouter);

export default router;
