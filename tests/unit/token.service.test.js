
import { describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import { TokenService } from "../../src/services/token.service.js";

function createRepository() {
  const rows = [];

  return {
    rows,
    create: vi.fn(async (data) => {
      const row = { id: crypto.randomUUID(), ...data };
      rows.push(row);
      return row;
    }),
    findByHash: vi.fn(async (hash) =>
      rows.find((row) => row.tokenHash === hash) ?? null,
    ),
    update: vi.fn(async (id, changes) => {
      const row = rows.find((item) => item.id === id);
      Object.assign(row, changes);
      return row;
    }),
    revokeFamily: vi.fn(async (familyId) => {
      for (const row of rows) {
        if (row.familyId === familyId) {
          row.revokedAt ??= new Date().toISOString();
        }
      }
    }),
    revokeAllForUser: vi.fn(async () => {}),
  };
}

function setup() {
  const repository = createRepository();
  const service = new TokenService(repository, {
    jwtSecret: "test-secret-that-is-long-enough-for-tests",
    accessTokenTtlSeconds: 900,
    refreshTokenTtlDays: 7,
  });

  return { repository, service };
}

describe("TokenService", () => {
  it("signs an access token with the user's ID and role", () => {
    const { service } = setup();
    const token = service.signAccessToken({
      id: "user-1",
      role: "customer",
    });

    const payload = jwt.decode(token);
    expect(payload.sub).toBe("user-1");
    expect(payload.role).toBe("customer");
  });

  it("verifies a valid access token", () => {
    const { service } = setup();
    const token = service.signAccessToken({
      id: "user-1",
      role: "admin",
    });

    expect(service.verifyAccessToken(token)).toEqual({
      id: "user-1",
      role: "admin",
    });
  });

  it("rejects an invalid access token", () => {
    const { service } = setup();

    expect(() => service.verifyAccessToken("invalid-token"))
      .toThrow("Invalid access token");
  });

  it("rejects an expired access token", () => {
    const { service } = setup();
    const token = jwt.sign(
      { role: "customer" },
      "test-secret-that-is-long-enough-for-tests",
      { subject: "user-1", expiresIn: -1 },
    );

    expect(() => service.verifyAccessToken(token))
      .toThrow("Access token expired");
  });

  it("rejects a token signed with a different secret", () => {
    const { service } = setup();
    const token = jwt.sign(
      { role: "admin" },
      "a-different-secret",
      { subject: "user-1" },
    );

    expect(() => service.verifyAccessToken(token))
      .toThrow("Invalid access token");
  });

  it("creates a refresh token and stores only its hash", async () => {
    const { repository, service } = setup();
    const result = await service.issueRefreshToken("user-1");

    expect(result.token).toBeTruthy();
    expect(repository.rows[0].userId).toBe("user-1");
    expect(repository.rows[0].tokenHash).not.toBe(result.token);
    expect(repository.rows[0].revokedAt).toBeNull();
  });

  it("sets refresh token expiry to seven days", async () => {
    const { service } = setup();
    const before = Date.now();
    const result = await service.issueRefreshToken("user-1");
    const expiry = new Date(result.expiresAt).getTime();

    expect(expiry).toBeGreaterThanOrEqual(before + 7 * 86400000);
    expect(expiry).toBeLessThanOrEqual(Date.now() + 7 * 86400000);
  });

  it("rotates a refresh token and revokes the old token", async () => {
    const { repository, service } = setup();
    const oldToken = await service.issueRefreshToken("user-1");

    const result = await service.rotateRefreshToken(oldToken.token);

    expect(result.userId).toBe("user-1");
    expect(result.refresh.token).not.toBe(oldToken.token);
    expect(repository.rows[0].revokedAt).toBeTruthy();
    expect(repository.rows[0].replacedBy).toBe(result.refresh.id);
  });

  it("rejects an unknown refresh token", async () => {
    const { service } = setup();

    await expect(service.rotateRefreshToken("unknown"))
      .rejects.toThrow("Invalid refresh token");
  });

  it("detects reuse and revokes the token family", async () => {
    const { repository, service } = setup();
    const oldToken = await service.issueRefreshToken("user-1");
    await service.rotateRefreshToken(oldToken.token);

    await expect(service.rotateRefreshToken(oldToken.token))
      .rejects.toThrow(/reuse detected/);

    expect(repository.revokeFamily).toHaveBeenCalledWith(
      repository.rows[0].familyId,
    );
  });

  it("revokes all refresh tokens for a user", async () => {
    const { repository, service } = setup();

    await service.revokeAllForUser("user-1");

    expect(repository.revokeAllForUser).toHaveBeenCalledWith("user-1");
  });
});
