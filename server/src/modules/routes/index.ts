import {Router} from "express";
import profilesRoutes from "../profiles/profiles.routes";
import  {invitationsRouter, workspacesRouter,}  from "../workspaces/workspaces.routes";
import { aiRouter } from "../ai/ai.routes";

const router = Router();

router.use("/profiles", profilesRoutes);
router.use("/workspaces", workspacesRouter);
router.use("/invitations", invitationsRouter);
router.use("/workspaces/:workspaceId/ai", aiRouter);

export default router;
