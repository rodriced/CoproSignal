import type { Database } from "./client";

/**
 * Demo data loaded by `pnpm db:seed`, run with the owner role. Each story adds its own part
 * (accounts, agencies, residences…); it must stay re-runnable on a freshly reset database.
 */
export async function seed(db: Database): Promise<void> {
  void db;
}
