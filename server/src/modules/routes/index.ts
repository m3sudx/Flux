import {Router} from "express";
import profilesRoutes from "../profiles/profiles.routes";
import  workspacesRoutes  from "../workspaces/workspaces.routes";

const router = Router();

router.use("/profiles", profilesRoutes);
router.use("/workspaces", workspacesRoutes);

export default router;
