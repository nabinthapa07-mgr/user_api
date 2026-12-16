
import { describe, expect, it } from "vitest";
import { AvatarService } from "../../src/services/avatar.service.js";
import { MemoryStorage } from "../fakes/memory.storage.js";

describe("AvatarService", () => {
  const createService = (driver = "local") => {
    const user = { id: "user-1", avatar: null };

    const imageService = {
      process: async () => ({
        contentType: "image/webp",
        variants: {
          64: Buffer.from("small"),
          256: Buffer.from("medium"),
          512: Buffer.from("large"),
        },
      }),
    };

    const storage = new MemoryStorage();

    const usersService = {
      getById: async () => user,
      setAvatar: async (userId, avatar) => {
        user.avatar = avatar;
      },
    };

    const service = new AvatarService({
      imageService,
      storage,
      usersService,
      config: { uploads: { driver } },
    });

    return { service, storage, user };
  };

  it("rejects an upload without a file", async () => {
    const { service } = createService();

    await expect(service.upload("user-1", null)).rejects.toMatchObject({
      status: 400,
    });
  });

  it("stores image variants and updates the user's avatar", async () => {
    const { service, storage, user } = createService();

    const avatar = await service.upload("user-1", {
      buffer: Buffer.from("original image"),
    });

    expect(Object.keys(avatar.variants)).toEqual(["64", "256", "512"]);
    expect(user.avatar.id).toBe(avatar.id);

    for (const variant of Object.values(avatar.variants)) {
      await expect(storage.get(variant.key)).resolves.toBeInstanceOf(Buffer);
    }
  });

  it("rejects removal when the user has no avatar", async () => {
    const { service } = createService();

    await expect(service.remove("user-1")).rejects.toMatchObject({
      status: 404,
    });
  });

  it("removes stored variants and clears the user's avatar", async () => {
    const { service, storage, user } = createService();

    const avatar = await service.upload("user-1", {
      buffer: Buffer.from("original image"),
    });

    await service.remove("user-1");

    expect(user.avatar).toBeNull();

    for (const variant of Object.values(avatar.variants)) {
      await expect(storage.get(variant.key)).rejects.toMatchObject({
        status: 404,
      });
    }
  });

  it("rejects direct uploads when storage is not S3", async () => {
    const { service } = createService("local");

    await expect(
      service.getUploadUrl("user-1", "image/png"),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("rejects unsupported content types for direct uploads", async () => {
    const { service } = createService("s3");

    await expect(
      service.getUploadUrl("user-1", "image/svg+xml"),
    ).rejects.toMatchObject({ status: 400 });
  });
});
