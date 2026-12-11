import type { Request, Response } from "express";
import { workspacesService } from "./workspaces.service";

export const workspacesController = {
  async list(req: Request, res: Response) {
    const data = await workspacesService.listWorkspaces(req.user!.accessToken);

    res.status(200).json({
      success: true,
      data,
    });
  },

  async create(req: Request, res: Response) {
    const data = await workspacesService.createWorkspace(
      req.user!.accessToken,
      req.body
    );

    res.status(201).json({
      success: true,
      data,
    });
  },

  async getById(req: Request, res: Response) {
    const data = await workspacesService.getWorkspaceById(
      req.user!.accessToken,
      req.params.workspaceId as string
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  async update(req: Request, res: Response) {
    const data = await workspacesService.updateWorkspace(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.body
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  async remove(req: Request, res: Response) {
    await workspacesService.deleteWorkspace(
      req.user!.accessToken,
      req.params.workspaceId as string
    );

    res.status(200).json({
      success: true,
      message: "Workspace deleted successfully",
    });
  },

  // Members

  async listMembers(req: Request, res: Response) {
    const data = await workspacesService.listMembers(
      req.user!.accessToken,
      req.params.workspaceId as string
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  async updateMemberRole(req: Request, res: Response) {
    const data = await workspacesService.updateMemberRole(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.userId as string,
      req.body
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  async removeMember(req: Request, res: Response) {
    await workspacesService.removeMember(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      message: "Member removed successfully",
    });
  },
  //invitation to join workspace
  async createInvitation(req: Request, res: Response) {
    const data = await workspacesService.createInvitation(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.user!.id,
      req.body
    );

    res.status(201).json({
      success: true,
      data,
    });
  },
  async listInvitations(req: Request, res: Response) {
    const data = await workspacesService.listInvitations(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      data,
    });
  },
  async revokeInvitation(req: Request, res: Response) {
    await workspacesService.revokeInvitation(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.invitationId as string
    );

    res.status(200).json({
      success: true,
      message: "Invitation revoked successfully",
    });
  },

  async acceptInvitation(req: Request, res: Response) {
    const data = await workspacesService.acceptInvitation(
      req.user!.accessToken,
      req.params.token as string
    );

    res.status(200).json({
      success: true,
      data,
    });
  },
};