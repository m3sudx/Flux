import {Router} from "express";
import { projectTasksRouter, taskRouter } from "../tasks/tasks.routes";

const router = Router();

router.use("/projects/:projectId/tasks", projectTasksRouter);
router.use("/tasks", taskRouter);

export default router;
