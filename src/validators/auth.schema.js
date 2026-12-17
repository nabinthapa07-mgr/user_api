import { z } from "zod";
import { ROLES } from "../services/users.service.js";
import { email, password } from "./user.schema.js";

export const loginSchema = z
  .object({
    email,
    password: z.string().min(1).max(72),
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(72),
    newPassword: password,
  })
  .strict();

export const changeRoleSchema = z
  .object({
    role: z.enum(ROLES),
  })
  .strict();
