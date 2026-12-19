import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { serverEnv } from "@/server/env";
import { createDatabase } from "./client";
import { withAgency } from "./tenant";
import { readAgencyScope } from "./tenant.repository";

// Runtime role coprosignal_app, on the local coprosignal_test database (.env.test).
const { db, pool } = createDatabase(serverEnv().DATABASE_URL);
afterAll(() => pool.end());

describe("tenant scope", () => {
  it("withAgency scopes its transaction to the agency, and only that transaction", async () => {
    const agencyId = randomUUID();

    expect(await withAgency(db, agencyId, (tx) => readAgencyScope(tx))).toBe(agencyId);
    expect(await db.transaction((tx) => readAgencyScope(tx))).toBeNull();
  });
});
