export class MemoryStorage {
  constructor() {
    this.files = new Map();
  }

  async put(key, buffer, contentType) {
    this.files.set(key, {
      buffer: Buffer.from(buffer),
      contentType,
    });

    return {
      key,
      url: this.urlFor(key),
      contentType,
    };
  }

  async get(key) {
    const file = this.files.get(key);

    if (!file) {
      const error = new Error("File not found");
      error.status = 404;
      throw error;
    }

    return Buffer.from(file.buffer);
  }

  async delete(key) {
    this.files.delete(key);
  }

  urlFor(key) {
    return `memory://${key}`;
  }

  async createPresignedUpload({ key, contentType, expiresIn = 300 }) {
    return {
      url: `memory://${key}`,
      method: "PUT",
      headers: { "Content-Type": contentType },
      key,
      expiresIn,
    };
  }
}