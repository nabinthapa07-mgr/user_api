import { describe, expect, it } from "vitest";
import { MemoryStorage } from "../fakes/memory.storage.js";

describe("MemoryStorage", () => {
  it("stores and retrieves a file", async () => {
    const storage = new MemoryStorage();
    const buffer = Buffer.from("test image");

    await storage.put("avatars/test.webp", buffer, "image/webp");

    const result = await storage.get("avatars/test.webp");

    expect(result).toEqual(buffer);
  });

  it("generates a URL for a stored file", () => {
    const storage = new MemoryStorage();

    expect(storage.urlFor("avatars/test.webp")).toBe(
      "memory://avatars/test.webp",
    );
  });

  it("deletes a stored file", async () => {
    const storage = new MemoryStorage();

    await storage.put(
      "avatars/test.webp",
      Buffer.from("test image"),
      "image/webp",
    );

    await storage.delete("avatars/test.webp");

    await expect(storage.get("avatars/test.webp")).rejects.toMatchObject({
      status: 404,
    });
  });

  it("creates a presigned upload result", async () => {
    const storage = new MemoryStorage();

    const result = await storage.createPresignedUpload({
      key: "incoming/test.png",
      contentType: "image/png",
    });

    expect(result).toMatchObject({
      key: "incoming/test.png",
      method: "PUT",
      headers: { "Content-Type": "image/png" },
      expiresIn: 300,
    });
  });

  it("overwrites an existing file with new content", async () => {
    const storage = new MemoryStorage();

    await storage.put(
      "avatars/test.webp",
      Buffer.from("old image"),
      "image/webp",
    );
    await storage.put(
      "avatars/test.webp",
      Buffer.from("new image"),
      "image/webp",
    );

    const result = await storage.get("avatars/test.webp");

    expect(result).toEqual(Buffer.from("new image"));
  });

  it("keeps files with different keys independent", async () => {
    const storage = new MemoryStorage();

    await storage.put("avatars/one.webp", Buffer.from("first"), "image/webp");
    await storage.put("avatars/two.webp", Buffer.from("second"), "image/webp");

    expect(await storage.get("avatars/one.webp")).toEqual(Buffer.from("first"));
    expect(await storage.get("avatars/two.webp")).toEqual(
      Buffer.from("second"),
    );
  });

  it("returns 404 when retrieving a file that does not exist", async () => {
    const storage = new MemoryStorage();

    await expect(storage.get("avatars/missing.webp")).rejects.toMatchObject({
      status: 404,
    });
  });

  it("uses a custom expiration for presigned uploads", async () => {
    const storage = new MemoryStorage();

    const result = await storage.createPresignedUpload({
      key: "incoming/custom.png",
      contentType: "image/png",
      expiresIn: 600,
    });

    expect(result.expiresIn).toBe(600);
  });
});
