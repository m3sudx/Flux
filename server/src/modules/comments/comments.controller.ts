import { Request, Response } from "express";
import { commentsService } from "./comments.service";

export const commentsController = {
  async createComment(req: Request, res: Response) {
    const data = await commentsService.createComment(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.taskId as string,
      req.user!.id,
      req.body
    );

    res.status(201).json({
      success: true,
      data,
    });
  },

  async listComments(req: Request, res: Response) {
    const data = await commentsService.listComments(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.taskId as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  async updateComment(req: Request, res: Response) {
    const data = await commentsService.updateComment(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.taskId as string,
      req.params.commentId as string,
      req.user!.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  async deleteComment(req: Request, res: Response) {
    const data = await commentsService.deleteComment(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.params.taskId as string,
      req.params.commentId as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      data,
    });
  },
};