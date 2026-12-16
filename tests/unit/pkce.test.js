import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  generateCodeVerifier,
  generateCodeChallenge,
  generateState,
} from "../../src/auth/pkce.js";

describe("PKCE helpers", () => {
  it("generates a valid code verifier", () => {
    const verifier = generateCodeVerifier();

    expect(verifier).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(verifier.length).toBeGreaterThanOrEqual(43);
  });

  it("generates the correct SHA-256 code challenge", () => {
    const verifier = generateCodeVerifier();

    const expected = createHash("sha256")
      .update(verifier)
      .digest("base64url");

    expect(generateCodeChallenge(verifier)).toBe(expected);
  });

  it("generates a unique state value", () => {
    const first = generateState();
    const second = generateState();

    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(first).not.toBe(second);
  });
});