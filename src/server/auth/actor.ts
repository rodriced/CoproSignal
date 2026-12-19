import { connection } from "next/server";
import { cache } from "react";
import { SEED_AGENCY_ID, SEED_AUTHOR_ID } from "@/server/db/seed";

/** Who acts: the user, their agency and their roles. Never sent by the client. */
export type Actor = {
  userId: string;
  agencyId: string;
  roles: readonly string[];
};

/**
 * STUB until s01 (ADR 021): always the seeded author, with no session and no role.
 * s01 replaces the body with the Better Auth session (redirect to sign-in when absent);
 * the signature and its callers stay.
 */
export const requireActor = cache(async (): Promise<Actor> => {
  await connection(); // request-time, like the session read that replaces it
  return { userId: SEED_AUTHOR_ID, agencyId: SEED_AGENCY_ID, roles: [] };
});
