
import { unauthorized } from "../utils/http-error.js";

export function authenticate(tokenService) {
  return (req, res, next) => {
    const header = req.headers.authorization;

    if (!header?.startsWith("Bearer ")) {
      return next(unauthorized("Access token required"));
    }

    const token = header.slice(7);

    try {
      req.user = tokenService.verifyAccessToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}
