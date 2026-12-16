
export async function bootstrapAdmin(usersService, { email, password }) {
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured");
  }

  const existing = await usersService.users.findByEmail(email);

  if (existing) {
    if (existing.role !== "admin") {
      return usersService.changeRole(existing.id, "admin");
    }

    return usersService.getById(existing.id);
  }

  return usersService.create(
    {
      firstName: "Admin",
      lastName: "User",
      email,
      password,
    },
    { role: "admin" },
  );
}
