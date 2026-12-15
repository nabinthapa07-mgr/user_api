
import { forbidden, unauthorized } from "../utils/http-error.js";

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(unauthorized("Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(forbidden("You do not have permission to perform this action"));
    }

    next();
  };
}
