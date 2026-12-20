import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { aiController } from "./ai.controller";
import { breakdownTaskSchema, draftTaskSchema,listGenerationsSchema,summarizeSchema } from "./ai.schema";
import { requireAuth } from "../../middlewares/auth.middleware";

export const aiRouter = Router({ mergeParams: true });

aiRouter.use(requireAuth);

aiRouter.post(
  "/draft-task",
  validate(draftTaskSchema),
  aiController.draftTask
);


aiRouter.post(
  "/ai/breakdown",
  validate(breakdownTaskSchema),
  aiController.breakdownTask
);

aiRouter.post(
  "/summarize",
  validate(summarizeSchema),
  aiController.summarize
);

aiRouter.get(
  "/ai-history",
  validate(listGenerationsSchema),
  aiController.listGenerations
);