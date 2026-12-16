import fs from "node:fs/promises";
import path from "node:path";
import { badRequest, notFound } from "../utils/http-error.js";

const SAFE_KEY = /^[\w-]+(\/[\w.-]+)*$/;

export class LocalDiskStorage {
  constructor({ root, publicBaseUrl }) {
    this.root = path.resolve(root);
    this.publicBaseUrl = publicBaseUrl.replace(/\/$/, "");
  }

  resolveKey(key) {
    if (
      typeof key !== "string" ||
      !SAFE_KEY.test(key) ||
      key.includes("..")
    ) {
      throw badRequest("Invalid storage key");
    }

    const fullPath = path.resolve(this.root, key);

    if (!fullPath.startsWith(this.root + path.sep)) {
      throw badRequest("Invalid storage key");
    }

    return fullPath;
  }

  async put(key, buffer, contentType) {
    const fullPath = this.resolveKey(key);

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);

    return {
      key,
      url: this.urlFor(key),
      contentType,
    };
  }

  async get(key) {
    const fullPath = this.resolveKey(key);

    try {
      return await fs.readFile(fullPath);
    } catch (error) {
      if (error.code === "ENOENT") {
        throw notFound("File not found");
      }

      throw error;
    }
  }

  async delete(key) {
    const fullPath = this.resolveKey(key);
    await fs.rm(fullPath, { force: true });
  }

  urlFor(key) {
    this.resolveKey(key);

    return `${this.publicBaseUrl}/uploads/${key
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`;
  }

  async createPresignedUpload() {
    throw notFound("Direct uploads are only available with S3 storage");
  }
}