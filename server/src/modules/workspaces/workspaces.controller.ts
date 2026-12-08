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
};