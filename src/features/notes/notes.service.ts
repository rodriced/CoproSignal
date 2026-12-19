import type { Actor } from "@/server/auth/actor";
import type { Database } from "@/server/db/client";
import type { CreateNoteInput } from "./notes.input";
import type { Note } from "./notes.schema";

type Ctx = { db: Database; actor: Actor };

export async function listNotes(ctx: Ctx): Promise<Note[]> {
  void ctx;
  return [];
}

export async function getNote(ctx: Ctx, input: { id: string }): Promise<Note> {
  void ctx;
  void input;
  return undefined as unknown as Note;
}

export async function createNote(ctx: Ctx, input: CreateNoteInput): Promise<Note> {
  void ctx;
  void input;
  return undefined as unknown as Note;
}
