import type { Database } from "./client";

/**
 * Demo and test data loaded by `pnpm db:seed` and `pnpm test:db:reset`, run with the owner role.
 * Each story adds its own part (accounts, agencies, residences…), fictitious only.
 *
 * Deterministic: fixed UUIDs and fixed dates written as literals, never `randomUUID()`,
 * `new Date()` or `Math.random()`, so every reset yields the same rows and tests can name them.
 * Re-runnable on a freshly reset database. Empty until s01 (no table exists yet); s01 adds two
 * residents so per-user data has two owners.
 */
export async function seed(db: Database): Promise<void> {
  void db;
}
