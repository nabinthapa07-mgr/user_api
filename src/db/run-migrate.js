import { migrate } from "./migrate.js";
import { pool } from "./pool.js";

try {
  await migrate();
} catch (error) {
  console.error("Migration failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
