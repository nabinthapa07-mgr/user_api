import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { createContainer } from "../../src/container.js";
import { FakeUsersRepository } from "../fakes/users.repository.js";

const USERS = "/api/v1/users";
const JWT_SECRET = "integration-test-secret-at-least-32-characters";

const sita = {
  firstName: "Sita",
  lastName: "Gurung",
  email: "sita@example.com",
  password: "Secret123",
  address: { street: "Lakeside Road 5", city: "Pokhara", country: "Nepal" },
};

describe("Users API (integration)", () => {
  let app;
  let container;
  let adminToken;
  let customerToken;

  const auth = (token) => ({
    Authorization: `Bearer ${token}`,
  });

  beforeEach(() => {
    container = createContainer({
      usersRepository: new FakeUsersRepository(),
      hashPassword: async (plain) => `fake-hash:${plain}`,
      jwtSecret: JWT_SECRET,
    });

    adminToken = container.tokenService.signAccessToken({
      id: "admin-id",
      role: "admin",
    });

    customerToken = container.tokenService.signAccessToken({
      id: "customer-id",
      role: "customer",
    });

    app = createApp(container);
  });

  it("POST → 201, and the injected hasher was used", async () => {
    const res = await request(app).post(USERS).set(auth(adminToken)).send(sita);

    expect(res.status).toBe(201);
    expect(res.body.data).not.toHaveProperty("passwordHash");

    const stored = await container.usersRepository.findById(res.body.data.id);
    expect(stored.passwordHash).toBe("fake-hash:Secret123");
  });

  it("each test starts with an empty store", async () => {
    const res = await request(app).get(USERS).set(auth(adminToken));

    expect(res.body.meta.total).toBe(0);
  });

  it("full lifecycle: create → get → patch → delete → 404", async () => {
    const { body } = await request(app)
      .post(USERS)
      .set(auth(adminToken))
      .send(sita);

    const url = `${USERS}/${body.data.id}`;

    expect((await request(app).get(url).set(auth(adminToken))).status).toBe(
      200,
    );

    expect(
      (
        await request(app)
          .patch(url)
          .set(auth(adminToken))
          .send({ phone: "+977-9811111111" })
      ).body.data.phone,
    ).toBe("+977-9811111111");

    expect((await request(app).delete(url).set(auth(adminToken))).status).toBe(
      204,
    );

    expect((await request(app).get(url).set(auth(adminToken))).status).toBe(
      404,
    );
  });

  it("rejects requests without an access token", async () => {
    const res = await request(app).get(USERS);
    expect(res.status).toBe(401);
  });

  it("customers cannot list users", async () => {
    const res = await request(app).get(USERS).set(auth(customerToken));

    expect(res.status).toBe(403);
  });

  describe("custom middleware", () => {
    it("requireJson: form-encoded POST → 415", async () => {
      const res = await request(app)
        .post(USERS)
        .type("form")
        .send("firstName=Sita");

      expect(res.status).toBe(415);
      expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    });

    it("validateIdParam: GET /users/123 → 400", async () => {
      const res = await request(app).get(`${USERS}/123`).set(auth(adminToken));

      expect(res.status).toBe(400);
      expect(res.body.detail).toBe("id must be a valid UUID");
    });

    it("validateIdParam also guards PATCH and DELETE", async () => {
      const patch = await request(app)
        .patch(`${USERS}/abc`)
        .set(auth(adminToken))
        .send({ phone: "+977-9811111111" });

      const remove = await request(app)
        .delete(`${USERS}/abc`)
        .set(auth(adminToken));

      expect(patch.status).toBe(400);
      expect(remove.status).toBe(400);
    });

    it("a valid but unknown UUID reaches the service → 404", async () => {
      const res = await request(app)
        .get(`${USERS}/15cfde80-9253-4e58-a113-a87a9e67498a`)
        .set(auth(adminToken));

      expect(res.status).toBe(404);
    });
  });

  it("a fake service can replace the real one entirely", async () => {
    const fakeService = {
      list: async () => ({
        data: [{ id: "x", firstName: "Fake" }],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
      }),
    };

    const fakeContainer = createContainer({
      usersService: fakeService,
      jwtSecret: JWT_SECRET,
    });

    const token = fakeContainer.tokenService.signAccessToken({
      id: "admin-id",
      role: "admin",
    });

    const fakeApp = createApp(fakeContainer);

    const res = await request(fakeApp).get(USERS).set(auth(token));

    expect(res.body.data).toEqual([{ id: "x", firstName: "Fake" }]);
  });
});
