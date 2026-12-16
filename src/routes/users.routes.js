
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

export function createUsersRouter(controller, tokenService) {
  const router = Router();

  // Validate IDs before authentication so malformed IDs return 400.
  router.param("id", validateIdParam);

  // All user-management routes require authentication.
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

  return router;
}
