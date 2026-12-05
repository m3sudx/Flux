import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import {supabase} from "../config/supabase";

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Missing or invalid Authorization header");
    }

    const token = authHeader.split(" ")[1];
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      throw new ApiError(401, "Invalid or expired token");
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
      accessToken: token,
    };

    next();
  } catch (err) {
    next(err);
  }
};