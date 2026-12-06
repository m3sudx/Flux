import { NextFunction, Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import {
  createProjectTask,
  deleteTask,
  getTaskDetails,
  listProjectTasks,
  moveTask,
  updateTask,
} from "./tasks.service";
import { CreateTaskInput, MoveTaskInput, TaskFilters, UpdateTaskInput } from "./tasks.schema";

const credentials = (req: Request) => {
  if (!req.user?.accessToken || !req.user.id) {
    throw new ApiError(401, "Authentication required");
  }
  return { accessToken: req.user.accessToken, userId: req.user.id };
};

const routeParam = (req: Request, name: string) => {
  const value = req.params[name];
  return Array.isArray(value) ? value[0] : value;
};

export const listTasks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken } = credentials(req);
    const data = await listProjectTasks(
      accessToken,
      routeParam(req, "projectId"),
      req.query as unknown as TaskFilters
    );
    return res.status(200).json({ success: true, data });
  } catch (error) { return next(error); }
};

export const createTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken, userId } = credentials(req);
    const data = await createProjectTask(
      accessToken,
      routeParam(req, "projectId"),
      userId,
      req.body as CreateTaskInput
    );
    return res.status(201).json({ success: true, data });
  } catch (error) { return next(error); }
};

export const getTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken } = credentials(req);
    const data = await getTaskDetails(accessToken, routeParam(req, "taskId"));
    return res.status(200).json({ success: true, data });
  } catch (error) { return next(error); }
};

export const patchTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken } = credentials(req);
    const data = await updateTask(accessToken, routeParam(req, "taskId"), req.body as UpdateTaskInput);
    return res.status(200).json({ success: true, data });
  } catch (error) { return next(error); }
};

export const patchTaskMove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken } = credentials(req);
    const data = await moveTask(accessToken, routeParam(req, "taskId"), req.body as MoveTaskInput);
    return res.status(200).json({ success: true, data });
  } catch (error) { return next(error); }
};

export const removeTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken } = credentials(req);
    const data = await deleteTask(accessToken, routeParam(req, "taskId"));
    return res.status(200).json({ success: true, data });
  } catch (error) { return next(error); }
};
