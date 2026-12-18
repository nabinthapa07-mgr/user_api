
import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { createContainer } from "./container.js";
import { bootstrapAdmin } from "./data/bootstrap-admin.js";
import { migrate } from "./db/migrate.js";
import { pool } from "./db/pool.js";

await migrate();

const container = createContainer();

await bootstrapAdmin(container.usersService, {
  email: config.adminEmail,
  password: config.adminPassword,
});

const app = createApp(container);

const server = app.listen(config.port, config.host, () => {
  console.log(
    `Users API on http://${config.host}:${config.port} (${config.env}, pid ${process.pid})`,
  );
});

function shutdown(signal) {
  console.log(`${signal} received — shutting down`);

  server.close(async () => {
    await pool.end();
    process.exit(0);
  });

  server.closeIdleConnections();

  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
