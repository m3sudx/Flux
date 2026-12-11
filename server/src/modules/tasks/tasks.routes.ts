import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import {
  createTask,
  getTask,
  listTasks,
  patchTask,
  patchTaskMove,
  removeTask,
} from "./tasks.controller";
import {
  createTaskSchema,
  listTasksSchema,
  moveTaskSchema,
  taskIdSchema,
  updateTaskSchema,
} from "./tasks.schema";

export const projectTasksRouter = Router({ mergeParams: true });
projectTasksRouter.use(requireAuth);
projectTasksRouter.get("/", validate(listTasksSchema), listTasks);
projectTasksRouter.post("/", validate(createTaskSchema), createTask);

export const taskRouter = Router();
taskRouter.use(requireAuth);
taskRouter.get("/:taskId", validate(taskIdSchema), getTask);
taskRouter.patch("/:taskId/move", validate(moveTaskSchema), patchTaskMove);
taskRouter.patch("/:taskId", validate(updateTaskSchema), patchTask);
taskRouter.delete("/:taskId", validate(taskIdSchema), removeTask);
