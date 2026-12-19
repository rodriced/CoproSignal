import { desc, eq } from "drizzle-orm";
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
