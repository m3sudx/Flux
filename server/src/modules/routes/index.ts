import {Router} from "express";
import profilesRoutes from "../profiles/profiles.routes";
import  {invitationsRouter, workspacesRouter,}  from "../workspaces/workspaces.routes";

const router = Router();

router.use("/profiles", profilesRoutes);
router.use("/workspaces", workspacesRouter);
router.use("/invitations", invitationsRouter);

export default router;
