import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validateBody } from "../middleware/validate-body.js";
import { validateIdParam } from "../middleware/validate-id.js";

import {
  createUserSchema,
  updateUserSchema,
} from "../validators/user.schema.js";

import { changeRoleSchema } from "../validators/auth.schema.js";

import {
  createUploadUrlSchema,
  completeUploadSchema,
} from "../validators/upload.schema.js";

export function createUsersRouter(
  controller,
  tokenService,
  avatarController,
  avatarUpload,
) {
  const router = Router();

  router.param("id", validateIdParam);

  router.use(authenticate(tokenService));

  router.get("/", authorize("admin"), controller.list);
  router.get("/:id", controller.getById);

  router.post(
    "/",
    authorize("admin"),
    validateBody(createUserSchema),
    controller.create,
  );

  router.patch(
    "/:id",
    validateBody(updateUserSchema, { partial: true }),
    controller.update,
  );

  router.patch(
    "/:id/role",
    authorize("admin"),
    validateBody(changeRoleSchema),
    controller.changeRole,
  );

  router.delete("/:id", controller.remove);

  // Avatar routes for the currently authenticated user.
  router.post("/me/avatar", avatarUpload, avatarController.upload);

  router.delete("/me/avatar", avatarController.remove);

  router.post(
    "/me/avatar/upload-url",
    validateBody(createUploadUrlSchema),
    avatarController.createUploadUrl,
  );

  router.post(
    "/me/avatar/complete",
    validateBody(completeUploadSchema),
    avatarController.completeUpload,
  );

  return router;
}