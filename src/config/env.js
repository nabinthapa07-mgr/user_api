
const toInt = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
};

const toSeconds = (value, fallback) => {
  const match = /^(\d+)(s|m|h|d)$/.exec(value ?? "");
  if (!match) return fallback;

  const amount = Number(match[1]);
  const units = { s: 1, m: 60, h: 3600, d: 86400 };

  return amount * units[match[2]];
};

const toDays = (value, fallback) => {
  const match = /^(\d+)d$/.exec(value ?? "");
  return match ? Number(match[1]) : fallback;
};

export const config = Object.freeze({
  env: process.env.NODE_ENV ?? "development",
  isProduction: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",

  port: toInt(process.env.PORT, 3000),
  host: process.env.HOST ?? "127.0.0.1",
  bodyLimit: process.env.BODY_LIMIT ?? "100kb",

  // Authentication
  jwtSecret: process.env.JWT_SECRET ?? "",
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL ?? "15m",
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL ?? "7d",

  accessTokenTtlSeconds: toSeconds(
    process.env.ACCESS_TOKEN_TTL,
    900,
  ),
  refreshTokenTtlDays: toDays(
    process.env.REFRESH_TOKEN_TTL,
    7,
  ),

  // Admin
  adminEmail: process.env.ADMIN_EMAIL ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",

  // GitHub OAuth
  githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
  githubCallbackUrl:
    process.env.GITHUB_CALLBACK_URL ??
    "http://localhost:3000/api/v1/auth/github/callback",

  // File uploads - Assignment 2.4
  uploads: {
    driver: process.env.STORAGE_DRIVER ?? "local",
    localDir: process.env.UPLOADS_DIR ?? "uploads",
    publicBaseUrl:
      process.env.PUBLIC_BASE_URL ?? "http://localhost:3000",
    maxBytes: toInt(
      process.env.UPLOAD_MAX_BYTES,
      5 * 1024 * 1024,
    ),
  },

  // S3 storage - Assignment 2.4
  s3: {
    region: process.env.S3_REGION ?? "us-east-1",
    bucket: process.env.S3_BUCKET,
    endpoint: process.env.S3_ENDPOINT,
    publicUrl: process.env.S3_PUBLIC_URL,
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  // Security - Assignment 2.5
  security: {
    corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),

    apiRateLimit: {
      windowMs: 15 * 60 * 1000,
      max: toInt(process.env.RATE_LIMIT_MAX, 300),
    },

    authRateLimit: {
      windowMs: 15 * 60 * 1000,
      max: toInt(process.env.AUTH_RATE_LIMIT_MAX, 5),
    },
  },
});
