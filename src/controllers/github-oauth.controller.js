import { config } from "../config/env.js";

const COOKIE_NAME = "refreshToken";

const cookieOptions = {
  httpOnly: true,
  secure: config.env === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
  maxAge: config.refreshTokenTtlDays * 24 * 60 * 60 * 1000,
};

export class GithubOAuthController {
  constructor(githubOAuthService) {
    this.githubOAuth = githubOAuthService;
  }

  start = async (req, res) => {
    const url = this.githubOAuth.createAuthorizationUrl();
    res.redirect(url);
  };

  callback = async (req, res) => {
    const { code, state } = req.query;

    if (typeof code !== "string" || typeof state !== "string") {
      return res.status(400).json({
        title: "Bad Request",
        detail: "GitHub code and state are required",
      });
    }

    const session = await this.githubOAuth.completeAuthorization(
      code,
      state,
    );

    res.cookie(COOKIE_NAME, session.refresh.token, cookieOptions);

    res.json({
      data: {
        user: session.user,
        accessToken: session.accessToken,
      },
    });
  };
}