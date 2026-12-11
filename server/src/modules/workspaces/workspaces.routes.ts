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
  createInvitationSchema,
  workspaceInvitationParamSchema,
  acceptInvitationSchema,
} from "./workspaces.schema";

export const workspacesRouter = Router();

workspacesRouter.use(requireAuth);

workspacesRouter.get("/", workspacesController.list);
workspacesRouter.post(
  "/",
  validate(createWorkspaceSchema),
  workspacesController.create,
);
workspacesRouter.get(
  "/:workspaceId",
  validate(workspaceIdParamSchema),
  workspacesController.getById,
);
workspacesRouter.patch(
  "/:workspaceId",
  validate(updateWorkspaceSchema),
  workspacesController.update,
);
workspacesRouter.delete(
  "/:workspaceId",
  validate(workspaceIdParamSchema),
  workspacesController.remove,
);
// Member routes
workspacesRouter.get(
  "/:workspaceId/members",
  validate(workspaceIdParamSchema),
  workspacesController.listMembers,
);
workspacesRouter.patch(
  "/:workspaceId/members/:userId",
  validate(updateMemberRoleSchema),
  workspacesController.updateMemberRole,
);
workspacesRouter.delete(
  "/:workspaceId/members/:userId",
  validate(workspaceMemberParamSchema),
  workspacesController.removeMember,
);
//invitation routes

workspacesRouter.post(
  "/:workspaceId/invitations",
  validate(createInvitationSchema),
  workspacesController.createInvitation,
);
workspacesRouter.get(
  "/:workspaceId/invitations",
  validate(workspaceIdParamSchema),
  workspacesController.listInvitations,
);

workspacesRouter.delete(
  "/:workspaceId/invitations/:invitationId",
  validate(workspaceInvitationParamSchema),
  workspacesController.revokeInvitation
);

  
export const invitationsRouter = Router();

invitationsRouter.post(
  "/:token/accept",requireAuth,
  validate(acceptInvitationSchema),
  workspacesController.acceptInvitation
);