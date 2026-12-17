import { z } from "zod";

export const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Must be a valid email address")
  .max(254);

export const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128)
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a number")

const name = z
  .string()
  .trim()
  .min(1)
  .max(50)
  .regex(/^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u, "Invalid name");

const phone = z.string().trim().max(30).optional();

const pastDate = z
  .string()
  .refine((value) => {
    const date = new Date(value);
    return !Number.isNaN(date.getTime()) && date < new Date();
  }, "Date must be in the past");

const addressSchema = z
  .object({
    street: z.string().trim().min(1).max(120),
    city: z.string().trim().min(1).max(80),
    postalCode: z.string().trim().max(20).optional(),
    country: z.string().trim().min(1).max(80),
  })
  .strict();

export const createUserSchema = z
  .object({
    firstName: name,
    lastName: name,
    email,
    password,
    phone,
    dateOfBirth: pastDate.optional(),
    address: addressSchema.optional(),
  })
  .strict();

export const updateUserSchema = createUserSchema
  .omit({ password: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
