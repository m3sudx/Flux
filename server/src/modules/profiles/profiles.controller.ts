import { NextFunction, Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { getMyProfile, updateMyProfile } from "./profiles.service";
import { UpdateProfileInput } from "./profiles.schema";

const getAccessToken = (req: Request) => {
  if (!req.user?.accessToken) throw new ApiError(401, "Authentication required");
  return req.user.accessToken;
};

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(getAccessToken(req));
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    return next(error);
  }
};

export const patchProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await updateMyProfile(
      getAccessToken(req),
      req.body as UpdateProfileInput
    );
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    return next(error);
  }
};
