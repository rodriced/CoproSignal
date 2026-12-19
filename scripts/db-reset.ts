import { Client } from "pg";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Drops and recreates the local database of DATABASE_OWNER_URL. Refuses anything not local.
 * With `--test`, also refuses a database whose name does not end in `_test`.
 */
async function main() {
  const ownerUrl = process.env.DATABASE_OWNER_URL;
  if (!ownerUrl) throw new Error("DATABASE_OWNER_URL is missing");
  const url = new URL(ownerUrl);
  if (!LOCAL_HOSTS.has(url.hostname))
    throw new Error(`Refusing to reset a non-local database (${url.hostname})`);
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!database) throw new Error("DATABASE_OWNER_URL names no database");
  if (process.argv.includes("--test") && !database.endsWith("_test"))
    throw new Error(`Refusing to reset ${database}: a test database name ends in _test`);

  url.pathname = "/postgres";
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const name = client.escapeIdentifier(database);
    await client.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await client.query(`CREATE DATABASE ${name}`);
  } finally {
    await client.end();
  }
  console.log(`[db:reset] ${database} recreated`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
