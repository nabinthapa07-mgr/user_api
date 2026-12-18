import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { createContainer } from "../../src/container.js";
import { FakeImageService } from "../fakes/images.js";
import { MemoryStorage } from "../fakes/memory.storage.js";
import { FakeUsersRepository } from "../fakes/users.repository.js";

const USERS = "/api/v1/users";
const JWT_SECRET = "integration-test-secret-at-least-32-characters";

const sita = {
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

describe("Avatar API (integration)", () => {
  let app;
  let container;
  let customerToken;
  let userId;

  const auth = (token) => ({
    Authorization: `Bearer ${token}`,
  });

  beforeEach(async () => {
    container = createContainer({
      usersRepository: new FakeUsersRepository(),
      hashPassword: async (plain) => `fake-hash:${plain}`,
      jwtSecret: JWT_SECRET,
      storage: new MemoryStorage(),
      imageService: new FakeImageService(),
    });

    const adminToken = container.tokenService.signAccessToken({
      id: "admin-id",
      role: "admin",
    });

    app = createApp(container);

    const created = await request(app)
      .post(USERS)
      .set(auth(adminToken))
      .send(sita);

    expect(created.status).toBe(201);

    userId = created.body.data.id;

    customerToken = container.tokenService.signAccessToken({
      id: userId,
      role: "customer",
    });
  });

  it("uploads an avatar and creates three variants", async () => {
    const res = await request(app)
      .post(`${USERS}/me/avatar`)
      .set(auth(customerToken))
      .attach("avatar", Buffer.from("fake image"), {
        filename: "avatar.png",
        contentType: "image/png",
      });

    expect(res.status).toBe(200);
    expect(res.body.data.avatar.id).toBeTruthy();

    expect(Object.keys(res.body.data.avatar.variants)).toEqual([
      "64",
      "256",
      "512",
    ]);

    const user = await container.usersService.getById(userId);
    expect(user.avatar.id).toBe(res.body.data.avatar.id);
  });

  it("removes an uploaded avatar", async () => {
    await request(app)
      .post(`${USERS}/me/avatar`)
      .set(auth(customerToken))
      .attach("avatar", Buffer.from("fake image"), {
        filename: "avatar.png",
        contentType: "image/png",
      });

    const res = await request(app)
      .delete(`${USERS}/me/avatar`)
      .set(auth(customerToken));

    expect(res.status).toBe(200);
    expect(res.body.data.message).toBe("Avatar removed");

    const user = await container.usersService.getById(userId);
    expect(user.avatar).toBeNull();
  });

  it("rejects avatar uploads without authentication", async () => {
    const res = await request(app)
      .post(`${USERS}/me/avatar`)
      .attach("avatar", Buffer.from("fake image"), {
        filename: "avatar.png",
        contentType: "image/png",
      });

    expect(res.status).toBe(401);
  });
});
