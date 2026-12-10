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
};