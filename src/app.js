
import express from "express";
import cookieParser from "cookie-parser";
import path from "node:path";
import { config } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { requestId } from "./middleware/request-id.js";
import { requestLogger } from "./middleware/request-logger.js";
import { requireJson } from "./middleware/require-json.js";
import { createUsersRouter } from "./routes/users.routes.js";
import { createAuthRouter } from "./routes/auth.routes.js";

export function createApp({
  usersController,
  authController,
  tokenService,
  githubOAuthController,
  avatarController,
  avatarUpload,
  securityMiddleware,
}) {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", "loopback");

  app.use(requestId);
  if (!config.isTest) app.use(requestLogger);

  app.use(securityMiddleware.helmet);
  app.use(securityMiddleware.cors);
  app.use("/api", securityMiddleware.apiRateLimit);

  app.use(cookieParser());
  app.use(requireJson);
  app.use(express.json({ limit: config.bodyLimit }));

  if (config.uploads.driver === "local") {
    app.use(
      "/uploads",
      express.static(path.resolve(config.uploads.localDir), {
        index: false,
        dotfiles: "deny",
      }),
    );
  }

  app.get("/health", (req, res) => {
    res.json({ status: "ok", uptimeSec: Math.round(process.uptime()) });
  });

  app.use(
    "/api/v1/auth",
    createAuthRouter(
      authController,
      tokenService,
      githubOAuthController,
      securityMiddleware,
    ),
  );

  app.use(
    "/api/v1/users",
    createUsersRouter(
      usersController,
      tokenService,
      avatarController,
      avatarUpload,
    ),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
