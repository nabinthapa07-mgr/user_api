
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody } from "../middleware/validate-body.js";
import { createUserSchema } from "../validators/user.schema.js";
import {
  loginSchema,
  changePasswordSchema,
} from "../validators/auth.schema.js";

export function createAuthRouter(
  authController,
  tokenService,
  githubOAuthController,
) {
  const router = Router();

  router.post(
    "/register",
    validateBody(createUserSchema),
    authController.register,
  );

  router.post(
    "/login",
    validateBody(loginSchema),
    authController.login,
  );

  router.post("/refresh", authController.refresh);
  router.post("/logout", authController.logout);

  router.get(
    "/me",
    authenticate(tokenService),
    authController.me,
  );

  router.patch(
    "/password",
    authenticate(tokenService),
    validateBody(changePasswordSchema),
    authController.changePassword,
  );

  // GitHub OAuth 2.0
  router.get("/github", githubOAuthController.start);
  router.get("/github/callback", githubOAuthController.callback);

  return router;
}
