import { createDatabase, type Database } from "@/server/db/client";
import { serverEnv } from "@/server/env";

let app: Database | undefined;
let worker: Database | undefined;

/** Database handle of the web entry points (pages, route handlers, Server Actions), role `coprosignal_app`. */
export function appDatabase(): Database {
  app ??= createDatabase(serverEnv().DATABASE_URL).db;
  return app;
}

/** Database handle of the job handlers, role `coprosignal_worker`. */
export function workerDatabase(): Database {
  worker ??= createDatabase(serverEnv().WORKER_DATABASE_URL).db;
  return worker;
}
