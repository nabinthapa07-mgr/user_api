import {
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
} from "../auth/pkce.js";

import { config } from "../config/env.js";
import { unauthorized } from "../utils/http-error.js";

export class GithubOAuthService {
  constructor(githubClient, authService) {
    this.github = githubClient;
    this.auth = authService;
    this.pending = new Map();
  }

  createAuthorizationUrl() {
    if (!config.githubClientId) {
      throw new Error("GitHub OAuth client ID is not configured");
    }

    const state = generateState();
    const verifier = generateCodeVerifier();
    const challenge = generateCodeChallenge(verifier);

    this.pending.set(state, {
      verifier,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      client_id: config.githubClientId,
      redirect_uri: config.githubCallbackUrl,
      scope: "read:user user:email",
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
    });

    return `https://github.com/login/oauth/authorize?${params}`;
  }

  async completeAuthorization(code, state) {
    if (!code || typeof code !== "string") {
      throw unauthorized("Missing GitHub authorization code");
    }

    const pending = this.pending.get(state);
    this.pending.delete(state);

    if (!pending || pending.expiresAt < Date.now()) {
      throw unauthorized("Invalid or expired OAuth state");
    }

    const accessToken = await this.github.exchangeCode(
      code,
      pending.verifier,
    );

    const profile = await this.github.getUser(accessToken);
    const email = await this.github.getPrimaryEmail(accessToken);

    return this.auth.loginWithGithub({
      githubId: String(profile.id),
      email,
      name: profile.name,
      login: profile.login,
    });
  }
}