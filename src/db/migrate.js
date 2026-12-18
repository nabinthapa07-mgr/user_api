import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pool } from "./pool.js";

const migrationPath = fileURLToPath(
  new URL("../../sql/001_create_users.sql", import.meta.url),
);

export const migrate = async () => {
  const sql = await readFile(migrationPath, "utf8");
  await pool.query(sql);
  console.log("Database migration completed.");
};
