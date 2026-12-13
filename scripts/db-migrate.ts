import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { PgBoss } from "pg-boss";
import { QUEUES } from "../src/server/jobs/queues";

const RUNTIME_ROLES = [
  { role: "coprosignal_app", urlVar: "DATABASE_URL" },
  { role: "coprosignal_worker", urlVar: "WORKER_DATABASE_URL" },
] as const;

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing`);
  return value;
}

async function main() {
  const ownerUrl = required("DATABASE_OWNER_URL");

  // 1. Schema migrations (drizzle/), as the owner.
  const client = new Client({ connectionString: ownerUrl });
  await client.connect();
  try {
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });

    // 2. Job queue schema and queues: DDL, so the owner installs them.
    const boss = new PgBoss({ connectionString: ownerUrl, migrate: true, supervise: false, schedule: false });
    await boss.start();
    for (const queue of QUEUES) {
      if (!(await boss.getQueue(queue.name))) await boss.createQueue(queue.name, queue.options);
    }
    await boss.stop({ graceful: false });

    // 3. Runtime roles may use the job tables, never alter them.
    await client.query(`
      GRANT USAGE ON SCHEMA pgboss TO coprosignal_app, coprosignal_worker;
      GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA pgboss TO coprosignal_app, coprosignal_worker;
      GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA pgboss TO coprosignal_app, coprosignal_worker;
      GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA pgboss TO coprosignal_app, coprosignal_worker;
    `);

    // 4. Runtime role passwords come from this environment's connection strings.
    for (const { role, urlVar } of RUNTIME_ROLES) {
      const url = new URL(required(urlVar));
      // The Supabase pooler names a role `<role>.<project-ref>`.
      const user = decodeURIComponent(url.username).split(".")[0];
      if (user !== role) throw new Error(`${urlVar} must log in as ${role}`);
      const password = client.escapeLiteral(decodeURIComponent(url.password));
      await client.query(`ALTER ROLE ${client.escapeIdentifier(role)} WITH LOGIN PASSWORD ${password}`);
    }
  } finally {
    await client.end();
  }
  console.log("[db:migrate] done");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
