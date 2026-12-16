import { oneOf, string } from "./rules.js";

export const createUploadUrlSchema = {
  contentType: {
    required: true,
    check: oneOf([
      "image/jpeg",
      "image/png",
      "image/webp",
    ]),
  },
};

export const completeUploadSchema = {
  key: {
    required: true,
    check: string({ max: 300 }),
  },
};