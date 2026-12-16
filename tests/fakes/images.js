export class FakeImageService {
  async process(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      const error = new Error("An image file is required");
      error.status = 400;
      throw error;
    }

    return {
      contentType: "image/webp",
      variants: {
        64: Buffer.from("fake-64"),
        256: Buffer.from("fake-256"),
        512: Buffer.from("fake-512"),
      },
    };
  }
}