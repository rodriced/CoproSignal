import { sql } from "drizzle-orm";
import type { Transaction } from "./client";
import { AGENCY_SETTING } from "./tenant";

/** The agency the transaction is scoped to by `withAgency`, or `null` outside of it. */
export async function readAgencyScope(tx: Transaction): Promise<string | null> {
  const { rows } = await tx.execute<{ agency_id: string | null }>(
    sql`select nullif(current_setting(${AGENCY_SETTING}, true), '') as agency_id`,
  );
  return rows[0]?.agency_id ?? null;
}
