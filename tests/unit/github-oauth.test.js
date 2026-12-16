import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/config/env.js", () => ({
  config: {
    githubClientId: "test-client-id",
    githubCallbackUrl: "http://localhost:3000/api/v1/auth/github/callback",
  },
}));

import { GithubOAuthService } from "../../src/services/github-oauth.service.js";

describe("GitHub OAuth service", () => {
  function setup() {
    const githubClient = {
      exchangeCode: vi.fn().mockResolvedValue("github-access-token"),
      getUser: vi.fn().mockResolvedValue({
        id: 123,
        name: "Test User",
        login: "testuser",
      }),
      getPrimaryEmail: vi.fn().mockResolvedValue("test@example.com"),
    };

    const authService = {
      loginWithGithub: vi.fn().mockResolvedValue({
        user: { id: "user-1" },
        accessToken: "test-token",
      }),
    };

    return {
      service: new GithubOAuthService(githubClient, authService),
      githubClient,
      authService,
    };
  }

  it("creates an authorization URL with PKCE and state", () => {
    const { service } = setup();
    const url = new URL(service.createAuthorizationUrl());

    expect(url.origin).toBe("https://github.com");
    expect(url.pathname).toBe("/login/oauth/authorize");
    expect(url.searchParams.get("client_id")).toBe("test-client-id");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("code_challenge")).toBeTruthy();
    expect(url.searchParams.get("state")).toBeTruthy();
  });

  it("completes authorization and creates a user session", async () => {
    const { service, githubClient, authService } = setup();
    const url = new URL(service.createAuthorizationUrl());
    const state = url.searchParams.get("state");

    const session = await service.completeAuthorization("test-code", state);

    expect(githubClient.exchangeCode).toHaveBeenCalledWith(
      "test-code",
      expect.any(String),
    );

    expect(authService.loginWithGithub).toHaveBeenCalledWith({
      githubId: "123",
      email: "test@example.com",
      name: "Test User",
      login: "testuser",
    });

    expect(session.accessToken).toBe("test-token");
  });

  it("rejects an invalid or reused state", async () => {
    const { service } = setup();

    await expect(
      service.completeAuthorization("test-code", "invalid-state"),
    ).rejects.toMatchObject({ status: 401 });
  });

  it("includes the required GitHub email scope", () => {
    const { service } = setup();
    const url = new URL(service.createAuthorizationUrl());

    expect(url.searchParams.get("scope")).toContain("read:user");
    expect(url.searchParams.get("scope")).toContain("user:email");
  });

  it("uses a different state for each authorization request", () => {
    const { service } = setup();
    const first = new URL(service.createAuthorizationUrl());
    const second = new URL(service.createAuthorizationUrl());

    expect(first.searchParams.get("state")).not.toBe(
      second.searchParams.get("state"),
    );
  });

  it("uses a different PKCE challenge for each authorization request", () => {
    const { service } = setup();
    const first = new URL(service.createAuthorizationUrl());
    const second = new URL(service.createAuthorizationUrl());

    expect(first.searchParams.get("code_challenge")).not.toBe(
      second.searchParams.get("code_challenge"),
    );
  });

  it("rejects a missing authorization code", async () => {
    const { service } = setup();
    const url = new URL(service.createAuthorizationUrl());
    const state = url.searchParams.get("state");

    await expect(
      service.completeAuthorization("", state),
    ).rejects.toMatchObject({ status: 401 });
  });

  it("rejects a missing state", async () => {
    const { service } = setup();

    await expect(
      service.completeAuthorization("test-code", ""),
    ).rejects.toMatchObject({ status: 401 });
  });

  it("does not create a session when GitHub email lookup fails", async () => {
    const { service, authService, githubClient } = setup();

    githubClient.getPrimaryEmail.mockRejectedValue(
      new Error("Email lookup failed"),
    );

    const url = new URL(service.createAuthorizationUrl());
    const state = url.searchParams.get("state");

    await expect(
      service.completeAuthorization("test-code", state),
    ).rejects.toThrow("Email lookup failed");

    expect(authService.loginWithGithub).not.toHaveBeenCalled();
  });
});