import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { workspacesController } from "./workspaces.controller";

 const route = Router();

route.use(requireAuth);

route.get("/", workspacesController.list);
 export default route;
