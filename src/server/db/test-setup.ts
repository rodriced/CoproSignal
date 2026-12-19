import { serverEnv } from "@/server/env";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Global setup of the `integration` Vitest project: loads .env.test, then refuses to run
 * against anything but a local database whose name ends in `_test`.
 * Recreate and seed that database with `pnpm test:db:reset`.
 */
export default function setup(): void {
  process.loadEnvFile(".env.test");
  for (const [name, value] of [
    ["DATABASE_URL", serverEnv().DATABASE_URL],
    ["WORKER_DATABASE_URL", serverEnv().WORKER_DATABASE_URL],
  ]) {
    const url = new URL(value);
    const database = decodeURIComponent(url.pathname.slice(1));
    if (!LOCAL_HOSTS.has(url.hostname) || !database.endsWith("_test"))
      throw new Error(`${name} must target a local *_test database, not ${url.hostname}/${database}`);
  }
}
