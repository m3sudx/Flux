import {Router} from "express";
import { projectTasksRouter, taskRouter } from "../tasks/tasks.routes";

const router = Router();

//api register routes here
//example: router.use("/users", userRoutes);
router.use("/projects/:projectId/tasks", projectTasksRouter);
router.use("/tasks", taskRouter);

export default router;
