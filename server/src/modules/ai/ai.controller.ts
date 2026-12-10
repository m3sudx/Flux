import { Request, Response } from "express";
import { aiService } from "./ai.service";
import { ListGenerationsQuery } from "./ai.schema";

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
  //ai history controller
  async listGenerations(req: Request, res: Response) {
    const filters: ListGenerationsQuery = {
      project_id: req.query.project_id as string | undefined,
      action_type: req.query.action_type as
        | "draft_task"
        | "breakdown"
        | "summarize"
        | undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      offset: req.query.offset ? Number(req.query.offset) : undefined,
    };

    const data = await aiService.listGenerations(
      req.user!.accessToken,
      req.params.workspaceId as string,
      req.user!.id,
      filters
    );

    res.status(200).json({
      success: true,
      data,
    });
  },
};