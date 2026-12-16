import sharp from "sharp";
import { badRequest } from "../utils/http-error.js";

const ALLOWED_FORMATS = new Set([
  "jpeg",
  "png",
  "webp",
  "gif",
  "avif",
]);

const MAX_PIXELS = 40_000_000;

export class ImageService {
  async process(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw badRequest("An image file is required");
    }

    let metadata;

    try {
      metadata = await sharp(buffer, {
        limitInputPixels: MAX_PIXELS,
        animated: false,
      }).metadata();
    } catch {
      throw badRequest("Invalid or unsupported image");
    }

    if (!ALLOWED_FORMATS.has(metadata.format)) {
      throw badRequest("Unsupported image format");
    }

    if (!metadata.width || !metadata.height) {
      throw badRequest("Invalid image dimensions");
    }

    if (metadata.width * metadata.height > MAX_PIXELS) {
      throw badRequest("Image dimensions are too large");
    }

    const variants = {};

    for (const size of [64, 256, 512]) {
      try {
        variants[size] = await sharp(buffer, {
          limitInputPixels: MAX_PIXELS,
          animated: false,
        })
          .rotate()
          .resize(size, size, {
            fit: "cover",
            position: "centre",
          })
          .webp({ quality: 82 })
          .toBuffer();
      } catch {
        throw badRequest("Could not process image");
      }
    }

    return {
      variants,
      contentType: "image/webp",
    };
  }
}