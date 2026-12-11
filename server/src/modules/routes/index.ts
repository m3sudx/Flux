import { Router } from "express";
import profilesRoutes from "../profiles/profiles.routes";
import  {invitationsRouter, workspacesRouter,}  from "../workspaces/workspaces.routes";
import { projectsRouter, workspaceProjectsRouter } from "../projects/projects.routes";
import {
  invitationsRouter,
  workspacesRouter,
} from "../workspaces/workspaces.routes";
import { aiRouter } from "../ai/ai.routes";
import { commentsRouter } from "../comments/comments.routes";

const router = Router();

router.use("/profiles", profilesRoutes);
router.use("/workspaces", workspacesRouter);
router.use("/workspaces", workspaceProjectsRouter);
router.use("/projects", projectsRouter);
router.use("/invitations", invitationsRouter);
router.use("/workspaces/:workspaceId/ai", aiRouter);
router.use("/workspaces/:workspaceId/tasks/:taskId/comments", commentsRouter);

export default router;
