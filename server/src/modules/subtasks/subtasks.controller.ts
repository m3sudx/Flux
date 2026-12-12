import { Request, Response } from "express";
import { subtasksService } from "./subtasks.service";

const params = (req: Request) => ({
  workspaceId: req.params.workspaceId as string,
  taskId: req.params.taskId as string,
  subtaskId: req.params.subtaskId as string,
});

export const subtasksController = {
  async createSubtask(req: Request, res: Response) {
    const { workspaceId, taskId } = params(req);
    const data = await subtasksService.createSubtask(req.user!.accessToken, workspaceId, taskId, req.user!.id, req.body);
    res.status(201).json({ success: true, data });
  },
  async listSubtasks(req: Request, res: Response) {
    const { workspaceId, taskId } = params(req);
    const data = await subtasksService.listSubtasks(req.user!.accessToken, workspaceId, taskId, req.user!.id);
    res.status(200).json({ success: true, data });
  },
  async updateSubtask(req: Request, res: Response) {
    const { workspaceId, taskId, subtaskId } = params(req);
    const data = await subtasksService.updateSubtask(req.user!.accessToken, workspaceId, taskId, subtaskId, req.user!.id, req.body);
    res.status(200).json({ success: true, data });
  },
  async deleteSubtask(req: Request, res: Response) {
    const { workspaceId, taskId, subtaskId } = params(req);
    const data = await subtasksService.deleteSubtask(req.user!.accessToken, workspaceId, taskId, subtaskId, req.user!.id);
    res.status(200).json({ success: true, data });
  },
};
