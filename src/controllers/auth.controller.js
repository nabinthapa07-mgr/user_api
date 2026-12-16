
import { config } from "../config/env.js";

const COOKIE_NAME = "refreshToken";

const cookieOptions = {
  httpOnly: true,
  secure: config.env === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
  maxAge: config.refreshTokenTtlDays * 24 * 60 * 60 * 1000,
};

export class AuthController {
  constructor(authService) {
    this.auth = authService;
  }

  #setRefreshCookie(res, refresh) {
    res.cookie(COOKIE_NAME, refresh.token, cookieOptions);
  }

  register = async (req, res) => {
    const session = await this.auth.register(req.body);
    this.#setRefreshCookie(res, session.refresh);

    res.status(201).json({
      data: {
        user: session.user,
        accessToken: session.accessToken,
      },
    });
  };

  login = async (req, res) => {
    const session = await this.auth.login(
      req.body.email,
      req.body.password,
    );

    this.#setRefreshCookie(res, session.refresh);

    res.json({
      data: {
        user: session.user,
        accessToken: session.accessToken,
      },
    });
  };

  refresh = async (req, res) => {
    const session = await this.auth.refresh(
      req.cookies?.[COOKIE_NAME],
    );

    this.#setRefreshCookie(res, session.refresh);

    res.json({
      data: {
        user: session.user,
        accessToken: session.accessToken,
      },
    });
  };

  logout = async (req, res) => {
    await this.auth.logout(req.cookies?.[COOKIE_NAME]);
    res.clearCookie(COOKIE_NAME, cookieOptions);
    res.status(204).end();
  };

  changePassword = async (req, res) => {
    await this.auth.changePassword(
      req.user.id,
      req.body.currentPassword,
      req.body.newPassword,
    );

    res.clearCookie(COOKIE_NAME, cookieOptions);
    res.status(204).end();
  };

  me = async (req, res) => {
    const user = await this.auth.users.getById(req.user.id);
    res.json({ data: user });
  };
}
