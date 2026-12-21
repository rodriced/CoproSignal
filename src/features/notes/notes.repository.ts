import { desc, eq, sql } from "drizzle-orm";
import type { Transaction } from "@/server/db/client";
import { notes, type NewNote, type Note } from "./notes.schema";

// Every query of the feature, each on the service's `tx` (ADR 020): no transaction opened here,
// no business rule, no visibility filter — the agency clause is the RLS policy of the table.

export function selectNotes(tx: Transaction): Promise<Note[]> {
  return tx.select().from(notes).orderBy(desc(notes.updatedAt));
}

export async function selectNote(tx: Transaction, id: string): Promise<Note | undefined> {
  const [note] = await tx.select().from(notes).where(eq(notes.id, id));
  return note;
}

export async function insertNote(tx: Transaction, values: NewNote): Promise<Note> {
  const [note] = await tx.insert(notes).values(values).returning();
  return note;
}

/** Locks the row for the rest of the transaction: the status read is the one the update replaces. */
export async function selectNoteForUpdate(tx: Transaction, id: string): Promise<Note | undefined> {
  const [note] = await tx.select().from(notes).where(eq(notes.id, id)).for("update");
  return note;
}

/** Undefined when no visible row matches: missing, or of another agency (RLS). */
export async function updateNoteById(
  tx: Transaction,
  id: string,
  values: Partial<Pick<NewNote, "title" | "body" | "status" | "publishedAt">>,
): Promise<Note | undefined> {
  const [note] = await tx
    .update(notes)
    .set({ ...values, updatedAt: sql`now()` })
    .where(eq(notes.id, id))
    .returning();
  return note;
}

/** Undefined when no visible row matches: missing, or of another agency (RLS). */
export async function deleteNoteById(tx: Transaction, id: string): Promise<Note | undefined> {
  const [note] = await tx.delete(notes).where(eq(notes.id, id)).returning();
  return note;
}
