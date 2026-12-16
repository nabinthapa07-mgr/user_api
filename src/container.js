import { UsersController } from "./controllers/users.controller.js";
import { AuthController } from "./controllers/auth.controller.js";
import { GithubOAuthController } from "./controllers/github-oauth.controller.js";

import { UsersRepository } from "./repositories/users.repository.js";
import { RefreshTokensRepository } from "./repositories/refresh-tokens.repository.js";

import { UsersService } from "./services/users.service.js";
import { TokenService } from "./services/token.service.js";
import { AuthService } from "./services/auth.service.js";
import { GithubOAuthClient } from "./services/github-oauth.client.js";
import { GithubOAuthService } from "./services/github-oauth.service.js";

import { config } from "./config/env.js";

export function createContainer(overrides = {}) {
  const usersRepository =
    overrides.usersRepository ?? new UsersRepository();

  const refreshTokensRepository =
    overrides.refreshTokensRepository ?? new RefreshTokensRepository();

  const usersService =
    overrides.usersService ??
    new UsersService(usersRepository, {
  hash: overrides.hashPassword,
  verify: overrides.verifyPassword,
});

  const tokenService =
    overrides.tokenService ??
    new TokenService(refreshTokensRepository, {
      jwtSecret: overrides.jwtSecret ?? config.jwtSecret,
      accessTokenTtlSeconds: config.accessTokenTtlSeconds,
      refreshTokenTtlDays: config.refreshTokenTtlDays,
    });

  const authService =
    overrides.authService ?? new AuthService(usersService, tokenService);

  const githubClient =
    overrides.githubClient ?? new GithubOAuthClient();

  const githubOAuthService =
    overrides.githubOAuthService ??
    new GithubOAuthService(githubClient, authService);

  const usersController = new UsersController(usersService);
  const authController = new AuthController(authService);
  const githubOAuthController =
    new GithubOAuthController(githubOAuthService);

  return {
    usersRepository,
    refreshTokensRepository,
    usersService,
    tokenService,
    authService,
    githubClient,
    githubOAuthService,
    usersController,
    authController,
    githubOAuthController,
  };
}