import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { createDatabase } from "@/server/db/client";
import { withAgency } from "@/server/db/tenant";
import { serverEnv } from "@/server/env";
import { insertNote, selectNote, selectNotes } from "./notes.repository";

// Runtime role coprosignal_app, on the local coprosignal_test database (.env.test).
const { db, pool } = createDatabase(serverEnv().DATABASE_URL);
afterAll(() => pool.end());

describe("notes repository", () => {
  it("AC5 — a note of another agency is invisible, in the list and by id", async () => {
    const agencyA = randomUUID();
    const agencyB = randomUUID();
    const id = randomUUID();
    await withAgency(db, agencyA, (tx) =>
      insertNote(tx, { id, agencyId: agencyA, authorId: randomUUID(), title: "T", body: "B" }),
    );

    // Control: its own agency reads it back, so an empty answer below is the RLS, not a failed insert.
    expect(await withAgency(db, agencyA, (tx) => selectNote(tx, id))).toMatchObject({
      id,
      agencyId: agencyA,
    });
    expect(await withAgency(db, agencyB, (tx) => selectNote(tx, id))).toBeUndefined();
    expect((await withAgency(db, agencyB, (tx) => selectNotes(tx))).map((note) => note.id)).not.toContain(id);
  });
});
