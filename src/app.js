import express from "express";
import cookieParser from "cookie-parser";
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
}) {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", "loopback");

  app.use(requestId);
  if (!config.isTest) app.use(requestLogger);

  app.use(cookieParser());
  app.use(requireJson);
  app.use(express.json({ limit: config.bodyLimit }));

  app.get("/health", (req, res) => {
    res.json({ status: "ok", uptimeSec: Math.round(process.uptime()) });
  });

   app.use(
    "/api/v1/auth",
    createAuthRouter(authController, tokenService, githubOAuthController),
  );
  app.use(
    "/api/v1/users",
    createUsersRouter(usersController, tokenService),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}