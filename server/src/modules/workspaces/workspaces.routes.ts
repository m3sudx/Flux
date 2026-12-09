import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { workspacesController } from "./workspaces.controller";
import {
  createWorkspaceSchema,
  updateMemberRoleSchema,
  updateWorkspaceSchema,
  workspaceIdParamSchema,
  workspaceMemberParamSchema,
} from "./workspaces.schema";

export const workspacesRouter = Router();

workspacesRouter.use(requireAuth);

workspacesRouter.get("/", workspacesController.list);
workspacesRouter.post(
  "/",
  validate(createWorkspaceSchema),
  workspacesController.create
);
workspacesRouter.get(
  "/:workspaceId",
  validate(workspaceIdParamSchema),
  workspacesController.getById
);
workspacesRouter.patch(
  "/:workspaceId",
  validate(updateWorkspaceSchema),
  workspacesController.update
);
workspacesRouter.delete(
  "/:workspaceId",
  validate(workspaceIdParamSchema),
  workspacesController.remove
);
// Member routes
workspacesRouter.get(
  "/:workspaceId/members",
  validate(workspaceIdParamSchema),
  workspacesController.listMembers
);
workspacesRouter.patch(
  "/:workspaceId/members/:userId",
  validate(updateMemberRoleSchema),
  workspacesController.updateMemberRole
);
workspacesRouter.delete(
  "/:workspaceId/members/:userId",
  validate(workspaceMemberParamSchema),
  workspacesController.removeMember
);