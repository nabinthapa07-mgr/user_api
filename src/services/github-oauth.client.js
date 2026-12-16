import { config } from "../config/env.js";
import { unauthorized } from "../utils/http-error.js";

const GITHUB_API = "https://api.github.com";

export class GithubOAuthClient {
  async exchangeCode(code, codeVerifier) {
    const response = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: config.githubClientId,
          client_secret: config.githubClientSecret,
          code,
          redirect_uri: config.githubCallbackUrl,
          code_verifier: codeVerifier,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok || data.error || !data.access_token) {
      throw unauthorized("GitHub authorization failed");
    }

    return data.access_token;
  }

  async getUser(accessToken) {
    const response = await fetch(`${GITHUB_API}/user`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!response.ok) {
      throw unauthorized("Could not retrieve GitHub profile");
    }

    return response.json();
  }

  async getPrimaryEmail(accessToken) {
    const response = await fetch(`${GITHUB_API}/user/emails`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!response.ok) {
      throw unauthorized("Could not retrieve GitHub email");
    }

    const emails = await response.json();
    const primary = emails.find(
      (entry) => entry.primary && entry.verified,
    );

    if (!primary) {
      throw unauthorized("A verified primary GitHub email is required");
    }

    return primary.email;
  }
}