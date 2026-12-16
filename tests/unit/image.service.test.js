import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { ImageService } from "../../src/services/image.service.js";

describe("ImageService", () => {
  const service = new ImageService();

  const createPng = () =>
    sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 255, g: 0, b: 0 },
      },
    })
      .png()
      .toBuffer();

  it("processes a valid PNG into three WebP variants", async () => {
    const result = await service.process(await createPng());

    expect(result.contentType).toBe("image/webp");
    expect(Object.keys(result.variants)).toEqual(["64", "256", "512"]);

    for (const [size, buffer] of Object.entries(result.variants)) {
      const metadata = await sharp(buffer).metadata();

      expect(metadata.format).toBe("webp");
      expect(metadata.width).toBe(Number(size));
      expect(metadata.height).toBe(Number(size));
    }
  });

  it("rejects invalid image data", async () => {
    await expect(
      service.process(Buffer.from("not an image")),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("rejects SVG images", async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>',
    );

    await expect(service.process(svg)).rejects.toMatchObject({
      status: 400,
    });
  });

  it("rejects an empty buffer", async () => {
    await expect(
      service.process(Buffer.alloc(0)),
    ).rejects.toMatchObject({ status: 400 });
  });
});