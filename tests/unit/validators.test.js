import { describe, expect, it } from "vitest";
import {
  createUserSchema,
  updateUserSchema,
} from "../../src/validators/user.schema.js";
import {
  loginSchema,
  changePasswordSchema,
  changeRoleSchema,
} from "../../src/validators/auth.schema.js";
import {
  presignSchema,
  completeUploadSchema,
} from "../../src/validators/upload.schema.js";

describe("User schemas", () => {
  const validUser = {
    firstName: "John",
    lastName: "Smith",
    email: "john@example.com",
    password: "Secret123",
  };

  it("accepts a valid user", () => {
    expect(createUserSchema.safeParse(validUser).success).toBe(true);
  });

  it("normalizes email", () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      email: " JOHN@EXAMPLE.COM ",
    });
    expect(result.data.email).toBe("john@example.com");
  });

  it("rejects an invalid email", () => {
    expect(
      createUserSchema.safeParse({
        ...validUser,
        email: "not-an-email",
      }).success,
    ).toBe(false);
  });

  it("rejects unknown user fields", () => {
    expect(
      createUserSchema.safeParse({
        ...validUser,
        isAdmin: true,
      }).success,
    ).toBe(false);
  });

  it("accepts a partial update", () => {
    expect(updateUserSchema.safeParse({ firstName: "Jane" }).success).toBe(
      true,
    );
  });

  it("rejects an empty update", () => {
    expect(updateUserSchema.safeParse({}).success).toBe(false);
  });

  it("rejects password in a user update", () => {
    expect(updateUserSchema.safeParse({ password: "Secret123" }).success).toBe(
      false,
    );
  });

  it("rejects unknown nested address fields", () => {
    expect(
      createUserSchema.safeParse({
        ...validUser,
        address: {
          street: "Main Street",
          city: "Pokhara",
          country: "Nepal",
          isAdmin: true,
        },
      }).success,
    ).toBe(false);
  });
});

describe("Authentication schemas", () => {
  it("accepts valid login credentials", () => {
    expect(
      loginSchema.safeParse({
        email: "john@example.com",
        password: "Secret123",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown login fields", () => {
    expect(
      loginSchema.safeParse({
        email: "john@example.com",
        password: "Secret123",
        role: "admin",
      }).success,
    ).toBe(false);
  });

  it("accepts a valid password change", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "Secret123",
        newPassword: "NewSecret123",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown password change fields", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "Secret123",
        newPassword: "NewSecret123",
        role: "admin",
      }).success,
    ).toBe(false);
  });

  it("rejects an unsupported role", () => {
    expect(changeRoleSchema.safeParse({ role: "superadmin" }).success).toBe(
      false,
    );
  });
});

describe("Upload schemas", () => {
  it("accepts an allowed image content type", () => {
    expect(presignSchema.safeParse({ contentType: "image/png" }).success).toBe(
      true,
    );
  });

  it("rejects an unsupported content type", () => {
    expect(
      presignSchema.safeParse({ contentType: "image/svg+xml" }).success,
    ).toBe(false);
  });

  it("accepts a valid upload key", () => {
    expect(
      completeUploadSchema.safeParse({ key: "avatars/user-1.png" }).success,
    ).toBe(true);
  });

  it("rejects an empty upload key", () => {
    expect(completeUploadSchema.safeParse({ key: "" }).success).toBe(false);
  });

  it("rejects unknown presign fields", () => {
    expect(
      presignSchema.safeParse({
        contentType: "image/png",
        key: "unexpected",
      }).success,
    ).toBe(false);
  });

  it("rejects unknown upload key fields", () => {
    expect(
      completeUploadSchema.safeParse({
        key: "avatars/user-1.png",
        ownerId: "unexpected",
      }).success,
    ).toBe(false);
  });
});
