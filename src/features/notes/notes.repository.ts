import type { Transaction } from "@/server/db/client";
import type { NewNote, Note } from "./notes.schema";

export async function selectNotes(tx: Transaction): Promise<Note[]> {
  void tx;
  return [];
}

export async function selectNote(tx: Transaction, id: string): Promise<Note | undefined> {
  void tx;
  void id;
  return undefined;
}

export async function insertNote(tx: Transaction, values: NewNote): Promise<Note> {
  void tx;
  void values;
  return undefined as unknown as Note;
}
