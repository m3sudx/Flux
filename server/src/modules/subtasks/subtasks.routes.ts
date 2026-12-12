import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { subtasksController } from "./subtasks.controller";
import { createSubtaskSchema, deleteSubtaskSchema, listSubtasksSchema, updateSubtaskSchema } from "./subtasks.schema";

export const subtasksRouter = Router({ mergeParams: true });
subtasksRouter.use(requireAuth);
subtasksRouter.get("/", validate(listSubtasksSchema), subtasksController.listSubtasks);
subtasksRouter.post("/", validate(createSubtaskSchema), subtasksController.createSubtask);
subtasksRouter.patch("/:subtaskId", validate(updateSubtaskSchema), subtasksController.updateSubtask);
subtasksRouter.delete("/:subtaskId", validate(deleteSubtaskSchema), subtasksController.deleteSubtask);
