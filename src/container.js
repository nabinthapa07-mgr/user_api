import { UsersController } from "./controllers/users.controller.js";
import { AuthController } from "./controllers/auth.controller.js";
import { GithubOAuthController } from "./controllers/github-oauth.controller.js";
import { AvatarController } from "./controllers/avatar.controller.js";
import { UsersRepository } from "./repositories/users.repository.js";
import { RefreshTokensRepository } from "./repositories/refresh-tokens.repository.js";
import { UsersService } from "./services/users.service.js";
import { TokenService } from "./services/token.service.js";
import { AuthService } from "./services/auth.service.js";
import { GithubOAuthClient } from "./services/github-oauth.client.js";
import { GithubOAuthService } from "./services/github-oauth.service.js";
import { ImageService } from "./services/image.service.js";
import { AvatarService } from "./services/avatar.service.js";
import { LocalDiskStorage } from "./storage/local-disk.storage.js";
import { S3Storage } from "./storage/s3.storage.js";
import { createAvatarUpload } from "./middleware/upload.js";
import { createSecurityMiddleware } from "./middleware/security.js";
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

  const storage =
    overrides.storage ??
    (config.uploads.driver === "s3"
      ? new S3Storage(config.s3)
      : new LocalDiskStorage({
          root: config.uploads.localDir,
          publicBaseUrl: config.uploads.publicBaseUrl,
        }));

  const imageService =
    overrides.imageService ?? new ImageService();

  const avatarService =
    overrides.avatarService ??
    new AvatarService({
      imageService,
      storage,
      usersService,
      config,
    });

  const avatarController =
    overrides.avatarController ?? new AvatarController(avatarService);

  const avatarUpload =
    overrides.avatarUpload ??
    createAvatarUpload({
      maxBytes: config.uploads.maxBytes,
    });

  const usersController = new UsersController(usersService);
  const securityMiddleware =
    overrides.securityMiddleware ??
    createSecurityMiddleware(config.security);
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
    storage,
    imageService,
    avatarService,
    avatarController,
    avatarUpload,
    securityMiddleware,
  };
}