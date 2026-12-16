import multer from "multer";
import { badRequest } from "../utils/http-error.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export function createAvatarUpload({ maxBytes = 5 * 1024 * 1024 } = {}) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxBytes,
      files: 1,
    },
    fileFilter: (req, file, callback) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        return callback(badRequest("Unsupported image format"));
      }

      callback(null, true);
    },
  }).single("avatar");
}