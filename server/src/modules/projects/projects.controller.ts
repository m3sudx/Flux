import type { Request, Response } from "express";
import { projectsService } from "./projects.service";

export const projectsController = {
  async listByWorkspace(req: Request, res: Response) {
    const data = await projectsService.listByWorkspace(
      req.user!.accessToken,
      req.params.workspaceId as string,
    );
    res.status(200).json({ success: true, data });
  },

  async create(req: Request, res: Response) {
    const data = await projectsService.create(
      req.user!.accessToken,
      req.user!.id,
      req.params.workspaceId as string,
      req.body,
    );
    res.status(201).json({ success: true, data });
  },

  async getById(req: Request, res: Response) {
    const data = await projectsService.getById(
      req.user!.accessToken,
      req.params.projectId as string,
    );
    res.status(200).json({ success: true, data });
  },

  async update(req: Request, res: Response) {
    const data = await projectsService.update(
      req.user!.accessToken,
      req.params.projectId as string,
      req.body,
    );
    res.status(200).json({ success: true, data });
  },

  async remove(req: Request, res: Response) {
    await projectsService.delete(req.user!.accessToken, req.params.projectId as string);
    res.status(200).json({ success: true, message: "Project deleted successfully" });
  },
};
