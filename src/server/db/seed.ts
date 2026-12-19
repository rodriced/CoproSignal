import type { Database } from "./client";

/** The agency of the reference CRUD (ADR 021); the agencies table lands with s01. */
export const SEED_AGENCY_ID = "a0f3c2d1-6b4e-4f8a-9c7d-1e2b3a4c5d60";
/** The author the stub `requireActor()` returns until s01 (src/server/auth/actor.ts). */
export const SEED_AUTHOR_ID = "b1e4d3c2-7a5f-4e9b-8d6c-2f3a4b5c6d71";

/**
 * Demo and test data loaded by `pnpm db:seed` and `pnpm test:db:reset`, run with the owner role.
 * Each story adds its own part (accounts, agencies, residences…), fictitious only.
 *
 * Deterministic: fixed UUIDs and fixed dates written as literals, never `randomUUID()`,
 * `new Date()` or `Math.random()`, so every reset yields the same rows and tests can name them.
 * Re-runnable on a freshly reset database. No row yet: the reference CRUD only needs the two
 * identities above (notes are created by its end-to-end test); s01 adds the agencies and users
 * tables, then two residents so per-user data has two owners.
 */
export async function seed(db: Database): Promise<void> {
  void db;
}
