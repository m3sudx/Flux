import {Router} from "express";
import profilesRoutes from "../profiles/profiles.routes";
import  {invitationsRouter, workspacesRouter,}  from "../workspaces/workspaces.routes";
import { projectsRouter, workspaceProjectsRouter } from "../projects/projects.routes";

const router = Router();

router.use("/profiles", profilesRoutes);
router.use("/workspaces", workspacesRouter);
router.use("/workspaces", workspaceProjectsRouter);
router.use("/projects", projectsRouter);
router.use("/invitations", invitationsRouter);

export default router;
