
import helmet from "helmet";
import cors from "cors";
import {
  rateLimit,
  ipKeyGenerator,
} from "express-rate-limit";

export function createSecurityMiddleware(securityConfig) {
  const allowedOrigins = new Set(securityConfig.corsOrigins);

  const helmetMiddleware = helmet({
    crossOriginResourcePolicy: {
      policy: "same-site",
    },
  });

  const corsMiddleware = cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
  });

  const apiRateLimit = rateLimit({
    windowMs: securityConfig.apiRateLimit.windowMs,
    limit: securityConfig.apiRateLimit.max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      type: "about:blank",
      title: "Too Many Requests",
      status: 429,
      detail: "Too many requests. Please try again later.",
    },
  });

  const authRateLimit = rateLimit({
    windowMs: securityConfig.authRateLimit.windowMs,
    limit: securityConfig.authRateLimit.max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => {
      const email = String(req.body?.email ?? "").trim().toLowerCase();
      return `${ipKeyGenerator(req.ip)}:${email}`;
    },
    message: {
      type: "about:blank",
      title: "Too Many Authentication Attempts",
      status: 429,
      detail: "Too many failed authentication attempts. Try again later.",
    },
  });

  const verifyOrigin = (req, res, next) => {
    const origin = req.get("Origin");

    if (origin && !allowedOrigins.has(origin)) {
      return res.status(403).json({
        type: "about:blank",
        title: "Forbidden",
        status: 403,
        detail: "Origin is not allowed.",
      });
    }

    next();
  };

  return {
    helmet: helmetMiddleware,
    cors: corsMiddleware,
    apiRateLimit,
    authRateLimit,
    verifyOrigin,
  };
}
