import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { createContainer } from "../../src/container.js";
import { FakeUsersRepository } from "../fakes/users.repository.js";

const AUTH = "/api/v1/auth";
const JWT_SECRET = "integration-test-secret-at-least-32-characters";

const user = {
  firstName: "Sita",
  lastName: "Gurung",
  email: "sita@example.com",
  password: "Secret123",
  address: {
    street: "Lakeside Road 5",
    city: "Pokhara",
    country: "Nepal",
  },
};

describe("Authentication API (integration)", () => {
  let app;
  let container;

  const register = () => request(app).post(`${AUTH}/register`).send(user);

  const auth = (token) => ({
    Authorization: `Bearer ${token}`,
  });

  const getCookie = (res) =>
    res.headers["set-cookie"]?.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );

  const cookieValue = (cookie) => cookie.split(";")[0];

  beforeEach(() => {
    container = createContainer({
      usersRepository: new FakeUsersRepository(),
      hashPassword: async (plain) => `fake-hash:${plain}`,
      verifyPassword: async (plain, stored) => stored === `fake-hash:${plain}`,
      jwtSecret: JWT_SECRET,
    });

    app = createApp(container);
  });

  it("registers a user and sets a secure refresh cookie", async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe("customer");
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.accessToken).toBeTruthy();

    const cookie = getCookie(res);
    expect(cookie).toBeTruthy();
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/api\/v1\/auth/i);
  });

  it("logs in with valid credentials", async () => {
    await register();

    const res = await request(app)
      .post(`${AUTH}/login`)
      .send({ email: user.email, password: user.password });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(getCookie(res)).toBeTruthy();
  });

  it("rejects an incorrect password", async () => {
    await register();

    const res = await request(app)
      .post(`${AUTH}/login`)
      .send({ email: user.email, password: "WrongPassword123" });

    expect(res.status).toBe(401);
  });

  it("rejects an unknown email", async () => {
    const res = await request(app)
      .post(`${AUTH}/login`)
      .send({ email: "unknown@example.com", password: "Secret123" });

    expect(res.status).toBe(401);
  });

  it("rejects invalid login input", async () => {
    const res = await request(app)
      .post(`${AUTH}/login`)
      .send({ email: user.email });

    expect(res.status).toBe(400);
  });

  it("rejects /me without an access token", async () => {
    const res = await request(app).get(`${AUTH}/me`);

    expect(res.status).toBe(401);
  });

  it("rejects /me with an invalid access token", async () => {
    const res = await request(app).get(`${AUTH}/me`).set(auth("invalid-token"));

    expect(res.status).toBe(401);
  });

  it("returns the current user with a valid access token", async () => {
    const login = await register();

    const res = await request(app)
      .get(`${AUTH}/me`)
      .set(auth(login.body.data.accessToken));

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(user.email);
    expect(res.body.data.passwordHash).toBeUndefined();
  });

  it("rejects refresh when no refresh cookie is provided", async () => {
    const res = await request(app).post(`${AUTH}/refresh`);

    expect(res.status).toBe(401);
  });

  it("rotates a valid refresh token", async () => {
    const registration = await register();
    const oldCookie = getCookie(registration);

    const res = await request(app)
      .post(`${AUTH}/refresh`)
      .set("Cookie", cookieValue(oldCookie));

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(getCookie(res)).toBeTruthy();
    expect(getCookie(res)).not.toBe(oldCookie);
  });

  it("rejects reuse of an already rotated refresh token", async () => {
    const registration = await register();
    const oldCookie = getCookie(registration);

    await request(app)
      .post(`${AUTH}/refresh`)
      .set("Cookie", cookieValue(oldCookie));

    const reuse = await request(app)
      .post(`${AUTH}/refresh`)
      .set("Cookie", cookieValue(oldCookie));

    expect(reuse.status).toBe(401);
  });

  it("logs out and revokes the refresh token", async () => {
    const registration = await register();
    const cookie = getCookie(registration);

    const logout = await request(app)
      .post(`${AUTH}/logout`)
      .set("Cookie", cookieValue(cookie));

    expect(logout.status).toBe(204);
    expect(logout.headers["set-cookie"]?.[0]).toMatch(/refreshToken=;/);

    const refresh = await request(app)
      .post(`${AUTH}/refresh`)
      .set("Cookie", cookieValue(cookie));

    expect(refresh.status).toBe(401);
  });

  it("changes password and revokes existing refresh tokens", async () => {
    const registration = await register();
    const cookie = getCookie(registration);
    const accessToken = registration.body.data.accessToken;

    const change = await request(app)
      .patch(`${AUTH}/password`)
      .set(auth(accessToken))
      .send({
        currentPassword: "Secret123",
        newPassword: "NewSecret456",
      });

    expect(change.status).toBe(204);

    const refresh = await request(app)
      .post(`${AUTH}/refresh`)
      .set("Cookie", cookieValue(cookie));

    expect(refresh.status).toBe(401);
  });

  it("rejects password change with an incorrect current password", async () => {
    const registration = await register();

    const res = await request(app)
      .patch(`${AUTH}/password`)
      .set(auth(registration.body.data.accessToken))
      .send({
        currentPassword: "WrongPassword123",
        newPassword: "NewSecret456",
      });

    expect(res.status).toBe(401);
  });

  it("rejects registration with an already registered email", async () => {
    await register();

    const res = await register();

    expect(res.status).toBe(409);
  });
});
