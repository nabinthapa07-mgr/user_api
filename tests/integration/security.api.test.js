import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { createContainer } from "../../src/container.js";

const JWT_SECRET = "security-integration-test-secret-32-characters";

describe("Security middleware (integration)", () => {
  const container = createContainer({
    jwtSecret: JWT_SECRET,
  });

  const app = createApp(container);

  it("adds Helmet security headers", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(res.headers["content-security-policy"]).toBeDefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("allows the configured CORS origin", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("does not allow an unknown CORS origin", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "https://untrusted.example");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("rejects a foreign Origin on refresh with 403", async () => {
    const res = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Origin", "https://untrusted.example");

    expect(res.status).toBe(403);
  });

  it("rejects unknown fields to prevent mass assignment", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({
        firstName: "Test",
        lastName: "User",
        email: "test-security@example.com",
        password: "Secret123",
        role: "admin",
      });

    expect(res.status).toBe(400);
  });
});