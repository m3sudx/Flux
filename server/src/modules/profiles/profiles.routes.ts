import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { getProfile, patchProfile } from "./profiles.controller";
import { updateProfileSchema } from "./profiles.schema";

const router = Router();

router.use(requireAuth);
router.get("/me", getProfile);
router.patch("/me", validate(updateProfileSchema), patchProfile);

export default router;
