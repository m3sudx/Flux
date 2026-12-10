import { Request, Response } from "express";
import { aiService } from "./ai.service";

export const aiController = {
  async draftTask(req: Request, res: Response) {
    const data = await aiService.draftTask(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.user!.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data,
    });
  },

  //breakdownTask controller

  async breakdownTask(req: Request, res: Response) {
    const data = await aiService.breakdownTask(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.user!.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data,
    });
  },
  //ai summarize controller
  async summarize(req: Request, res: Response) {
    const data = await aiService.summarize(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.user!.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data,
    });
  },
};