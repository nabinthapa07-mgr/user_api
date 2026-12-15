
import { describe, expect, it } from "vitest";
import {
  canReadUser,
  canUpdateUser,
  canDeleteUser,
  canChangeRole,
} from "../../src/auth/policies.js";

describe("Authorization policies", () => {
  const admin = { id: "admin-1", role: "admin" };
  const customer = { id: "user-1", role: "customer" };
  const anotherCustomer = { id: "user-2", role: "customer" };

  describe("canReadUser", () => {
    it("allows a user to read their own profile", () => {
      expect(canReadUser(customer, "user-1")).toBe(true);
    });

    it("allows an admin to read another user's profile", () => {
      expect(canReadUser(admin, "user-2")).toBe(true);
    });

    it("denies a customer access to another user's profile", () => {
      expect(canReadUser(customer, "user-2")).toBe(false);
    });

    it("denies an unauthenticated actor", () => {
      expect(canReadUser(null, "user-1")).toBe(false);
    });

    it("denies a customer with a different user ID", () => {
      expect(canReadUser(anotherCustomer, "user-1")).toBe(false);
    });
  });

  describe("canUpdateUser", () => {
    it("allows a user to update their own profile", () => {
      expect(canUpdateUser(customer, "user-1")).toBe(true);
    });

    it("allows an admin to update another user's profile", () => {
      expect(canUpdateUser(admin, "user-2")).toBe(true);
    });

    it("denies a customer updating another user's profile", () => {
      expect(canUpdateUser(customer, "user-2")).toBe(false);
    });

    it("denies an unauthenticated actor", () => {
      expect(canUpdateUser(undefined, "user-1")).toBe(false);
    });

    it("denies a customer with a different user ID", () => {
      expect(canUpdateUser(anotherCustomer, "user-1")).toBe(false);
    });
  });

  describe("canDeleteUser", () => {
    it("allows an admin to delete another user", () => {
      expect(canDeleteUser(admin, "user-1")).toBe(true);
    });

    it("denies an admin deleting their own account", () => {
      expect(canDeleteUser(admin, "admin-1")).toBe(false);
    });

    it("denies a customer deleting another user", () => {
      expect(canDeleteUser(customer, "user-2")).toBe(false);
    });

    it("denies a customer deleting their own account", () => {
      expect(canDeleteUser(customer, "user-1")).toBe(false);
    });

    it("denies an unauthenticated actor", () => {
      expect(canDeleteUser(null, "user-1")).toBe(false);
    });
  });

  describe("canChangeRole", () => {
    it("allows an admin to change roles", () => {
      expect(canChangeRole(admin)).toBe(true);
    });

    it("denies a customer changing roles", () => {
      expect(canChangeRole(customer)).toBe(false);
    });

    it("denies an unauthenticated actor", () => {
      expect(canChangeRole(null)).toBe(false);
    });

    it("denies an actor without a role", () => {
      expect(canChangeRole({ id: "user-3" })).toBe(false);
    });

    it("denies an unknown role", () => {
      expect(canChangeRole({ id: "user-4", role: "guest" })).toBe(false);
    });
  });
});
