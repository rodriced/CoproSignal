import { z } from "zod";
import type { Actor } from "@/server/auth/actor";
import type { Database } from "@/server/db/client";
import { withAgency } from "@/server/db/tenant";
import { NotFoundError, ValidationError } from "@/server/errors";
import {
  createNoteInputSchema,
  noteIdInputSchema,
  type CreateNoteInput,
  type NoteIdInput,
  type UpdateNoteInput,
} from "./notes.input";
import { insertNote, selectNote, selectNotes } from "./notes.repository";
import type { Note } from "./notes.schema";

// No CASL yet (s03): the agency RLS is the only access rule of the reference CRUD (ADR 021).
type Ctx = { db: Database; actor: Actor };

function parse<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw new ValidationError(result.error);
  return result.data;
}

export async function listNotes(ctx: Ctx): Promise<Note[]> {
  return withAgency(ctx.db, ctx.actor.agencyId, (tx) => selectNotes(tx));
}

export async function getNote(ctx: Ctx, input: NoteIdInput): Promise<Note> {
  const { id } = parse(noteIdInputSchema, input);
  return withAgency(ctx.db, ctx.actor.agencyId, async (tx) => {
    const note = await selectNote(tx, id);
    if (!note) throw new NotFoundError("note.not_found");
    return note;
  });
}

export async function createNote(ctx: Ctx, input: CreateNoteInput): Promise<Note> {
  const data = parse(createNoteInputSchema, input);
  return withAgency(ctx.db, ctx.actor.agencyId, (tx) =>
    insertNote(tx, {
      ...data,
      status: "draft",
      authorId: ctx.actor.userId,
      agencyId: ctx.actor.agencyId,
    }),
  );
}

// Skeletons (acceptance tests): no logic yet.
/* eslint-disable @typescript-eslint/no-unused-vars -- skeleton parameters, replaced by the code phase */
export async function updateNote(_ctx: Ctx, _input: UpdateNoteInput): Promise<Note | undefined> {
  return undefined;
}

export async function publishNote(_ctx: Ctx, _input: NoteIdInput, _now: Date): Promise<Note | undefined> {
  return undefined;
}

export async function unpublishNote(_ctx: Ctx, _input: NoteIdInput): Promise<Note | undefined> {
  return undefined;
}

export async function archiveNote(_ctx: Ctx, _input: NoteIdInput): Promise<Note | undefined> {
  return undefined;
}

export async function deleteNote(_ctx: Ctx, _input: NoteIdInput): Promise<Note | undefined> {
  return undefined;
}
