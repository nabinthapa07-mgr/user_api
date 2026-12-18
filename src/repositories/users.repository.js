
import { pool } from "../db/pool.js";
import { mapUser } from "../db/mappers.js";

const fields = {
  firstName: "first_name",
  lastName: "last_name",
  email: "email",
  passwordHash: "password_hash",
  role: "role",
  phone: "phone",
  dateOfBirth: "date_of_birth",
  address: "address",
  githubId: "github_id",
  avatar: "avatar",
};

export class UsersRepository {
  async findAll() {
    const { rows } = await pool.query(
      "SELECT * FROM users ORDER BY created_at DESC",
    );
    return rows.map(mapUser);
  }

  async findById(id) {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [id],
    );
    return mapUser(rows[0]);
  }

  async findByEmail(email) {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
      [email],
    );
    return mapUser(rows[0]);
  }

  async findByGithubId(githubId) {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE github_id = $1",
      [githubId],
    );
    return mapUser(rows[0]);
  }

  async create(data) {
    const values = [
      data.firstName,
      data.lastName,
      data.email,
      data.passwordHash ?? null,
      data.role ?? "customer",
      data.phone ?? null,
      data.dateOfBirth ?? null,
      data.address ?? null,
      data.githubId ?? null,
      data.avatar ?? null,
    ];

    const { rows } = await pool.query(
      `INSERT INTO users (
        first_name, last_name, email, password_hash, role,
        phone, date_of_birth, address, github_id, avatar
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      values,
    );

    return mapUser(rows[0]);
  }

  async update(id, changes) {
    const entries = Object.entries(changes)
      .filter(([key]) => fields[key]);

    if (entries.length === 0) {
      return this.findById(id);
    }

    const assignments = entries.map(
      ([key], index) => `${fields[key]} = $${index + 1}`,
    );

    const values = entries.map(([key, value]) => value);
    values.push(id);

    const { rows } = await pool.query(
      `UPDATE users
       SET ${assignments.join(", ")}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    return mapUser(rows[0]);
  }

  async delete(id) {
    const { rowCount } = await pool.query(
      "DELETE FROM users WHERE id = $1",
      [id],
    );
    return rowCount > 0;
  }
}
