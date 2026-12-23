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
  "/comments",
  validate(createCommentSchema),
  commentsController.createComment
);

commentsRouter.get(
  "/comments",
  validate(listCommentsSchema),
  commentsController.listComments
);


commentsRouter.patch(
  "/comments/:commentId",
  validate(updateCommentSchema),
  commentsController.updateComment
);

commentsRouter.delete(
  "/comments/:commentId",
  validate(deleteCommentSchema),
  commentsController.deleteComment
);