import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { aiController } from "./ai.controller";
import { draftTaskSchema } from "./ai.schema";
import { requireAuth } from "../../middlewares/auth.middleware";

export const aiRouter = Router({ mergeParams: true });

aiRouter.use(requireAuth);

aiRouter.post(
  "/draft-task",
  validate(draftTaskSchema),
  aiController.draftTask
);