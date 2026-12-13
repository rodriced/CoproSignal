import { sql } from "drizzle-orm";
import { pgPolicy } from "drizzle-orm/pg-core";
import type { Database, Transaction } from "./client";
import { appRole, workerRole } from "./roles";

/** Transaction-local setting read by the RLS policies of every business table. */
export const AGENCY_SETTING = "app.agency_id";

/**
 * Runs `work` in one transaction scoped to an agency: RLS only lets through rows whose
 * `agency_id` matches. Every business read or write goes through here.
 */
export async function withAgency<T>(
  db: Database,
  agencyId: string,
  work: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config(${AGENCY_SETTING}, ${agencyId}, true)`);
    return work(tx);
  });
}

/**
 * The RLS policy of a business table, to declare in its pgTable(...).enableRLS().
 * The table also needs `ALTER TABLE ... FORCE ROW LEVEL SECURITY` in a custom migration.
 */
export function agencyIsolationPolicy(name: string) {
  const sameAgency = sql`agency_id = nullif(current_setting('app.agency_id', true), '')::uuid`;
  return pgPolicy(`${name}_agency_isolation`, {
    as: "permissive",
    for: "all",
    to: [appRole, workerRole],
    using: sameAgency,
    withCheck: sameAgency,
  });
}
