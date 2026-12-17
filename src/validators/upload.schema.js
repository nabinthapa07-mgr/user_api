import { z } from "zod";

export const presignSchema = z
  .object({
    contentType: z.enum([
      "image/jpeg",
      "image/png",
      "image/webp",
    ]),
  })
  .strict();

export const completeUploadSchema = z
  .object({
    key: z.string().trim().min(1).max(300),
  })
  .strict();
