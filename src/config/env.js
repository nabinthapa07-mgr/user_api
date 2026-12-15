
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
  port: toInt(process.env.PORT, 3000),
  host: process.env.HOST ?? "127.0.0.1",
  bodyLimit: process.env.BODY_LIMIT ?? "100kb",
  isTest: process.env.NODE_ENV === "test",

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

  adminEmail: process.env.ADMIN_EMAIL ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",

  githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
  githubCallbackUrl:
    process.env.GITHUB_CALLBACK_URL ??
    "http://localhost:3000/api/v1/auth/github/callback",
});
