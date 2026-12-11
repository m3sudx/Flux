import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { commentsController } from "./comments.controller";
import {
  createCommentSchema,
  deleteCommentSchema,
  listCommentsSchema,
  updateCommentSchema,
} from "./comments.schema";
import { requireAuth } from "../../middlewares/auth.middleware";

export const commentsRouter = Router({ mergeParams: true });

commentsRouter.use(requireAuth);
commentsRouter.post(
  "/",
  validate(createCommentSchema),
  commentsController.createComment
);

commentsRouter.get(
  "/",
  validate(listCommentsSchema),
  commentsController.listComments
);

commentsRouter.patch(
  "/:commentId",
  validate(updateCommentSchema),
  commentsController.updateComment
);

commentsRouter.delete(
  "/:commentId",
  validate(deleteCommentSchema),
  commentsController.deleteComment
);