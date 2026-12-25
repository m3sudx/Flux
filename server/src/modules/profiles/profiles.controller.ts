import { NextFunction, Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { getMyProfile, updateMyProfile } from "./profiles.service";
import { UpdateProfileInput } from "./profiles.schema";

const getAuthContext = (req: Request) => {
  if (!req.user?.accessToken || !req.user?.id) {
    throw new ApiError(401, "Authentication required");
  }
  return { accessToken: req.user.accessToken, userId: req.user.id };
};

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken, userId } = getAuthContext(req);
    const profile = await getMyProfile(accessToken, userId);
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    return next(error);
  }
};

export const patchProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accessToken, userId } = getAuthContext(req);
    const profile = await updateMyProfile(
      accessToken,
      userId,
      req.body as UpdateProfileInput
    );
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    return next(error);
  }
};
