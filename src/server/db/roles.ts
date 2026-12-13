import { pgRole } from "drizzle-orm/pg-core";

/**
 * Database roles, created by the custom migration drizzle/0000_roles.sql.
 * Neither owns a table nor bypasses RLS. The web app logs in as `appRole`, the worker as `workerRole`.
 */
export const appRole = pgRole("coprosignal_app").existing();
export const workerRole = pgRole("coprosignal_worker").existing();
