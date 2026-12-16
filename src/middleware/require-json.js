import { HttpError } from "../utils/http-error.js";

const METHODS_WITH_BODY = new Set(["POST", "PUT", "PATCH"]);

const hasBody = (req) => {
  // Preserve compatibility with simple middleware test mocks.
  if (!req.headers && typeof req.get !== "function") {
    return true;
  }

  return (
    req.get?.("transfer-encoding") !== undefined ||
    Number(
      req.get?.("content-length") ??
        req.headers?.["content-length"] ??
        0,
    ) > 0
  );
};

export function requireJson(req, res, next) {
  if (
    METHODS_WITH_BODY.has(req.method) &&
    hasBody(req) &&
    !req.is("application/json") &&
    !req.is("multipart/form-data")
  ) {
    return next(
      new HttpError(
        415,
        "Unsupported Media Type",
        "Content-Type must be application/json or multipart/form-data",
      ),
    );
  }

  next();
}