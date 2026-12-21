import { z } from "zod";
import type { Actor } from "@/server/auth/actor";
import type { Database, Transaction } from "@/server/db/client";
import { withAgency } from "@/server/db/tenant";
import { ConflictError, NotFoundError, ValidationError } from "@/server/errors";
import {
  createNoteInputSchema,
  noteIdInputSchema,
  updateNoteInputSchema,
  type CreateNoteInput,
  type NoteIdInput,
  type UpdateNoteInput,
} from "./notes.input";
import {
  deleteNoteById,
  insertNote,
  selectNote,
  selectNoteForUpdate,
  selectNotes,
  updateNoteById,
} from "./notes.repository";
import { canEdit, canTransition, type NoteStatus } from "./notes.rules";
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

/** Locked read of a visible note; missing or of another agency → not found. */
async function lockNote(tx: Transaction, id: string): Promise<Note> {
  const note = await selectNoteForUpdate(tx, id);
  if (!note) throw new NotFoundError("note.not_found");
  return note;
}

/** The row is locked by lockNote, so it is found; a missing row would still answer not found. */
async function writeNote(tx: Transaction, id: string, values: Parameters<typeof updateNoteById>[2]) {
  const note = await updateNoteById(tx, id, values);
  if (!note) throw new NotFoundError("note.not_found");
  return note;
}

export async function updateNote(ctx: Ctx, input: UpdateNoteInput): Promise<Note> {
  const { id, title, body } = parse(updateNoteInputSchema, input);
  return withAgency(ctx.db, ctx.actor.agencyId, async (tx) => {
    const note = await lockNote(tx, id);
    if (!canEdit(note.status)) throw new ConflictError("note.not_editable");
    return writeNote(tx, id, { title, body });
  });
}

/** Moves a note along the transitions of notes.rules.ts; a forbidden one writes nothing. */
async function transitionNote(
  ctx: Ctx,
  input: NoteIdInput,
  to: NoteStatus,
  values: Omit<Parameters<typeof updateNoteById>[2], "status">,
): Promise<Note> {
  const { id } = parse(noteIdInputSchema, input);
  return withAgency(ctx.db, ctx.actor.agencyId, async (tx) => {
    const note = await lockNote(tx, id);
    if (!canTransition(note.status, to)) throw new ConflictError("note.invalid_transition");
    return writeNote(tx, id, { status: to, ...values });
  });
}

export function publishNote(ctx: Ctx, input: NoteIdInput, now: Date): Promise<Note> {
  return transitionNote(ctx, input, "published", { publishedAt: now });
}

export function unpublishNote(ctx: Ctx, input: NoteIdInput): Promise<Note> {
  return transitionNote(ctx, input, "draft", { publishedAt: null });
}

export function archiveNote(ctx: Ctx, input: NoteIdInput): Promise<Note> {
  return transitionNote(ctx, input, "archived", {});
}

/** Allowed in any status. */
export async function deleteNote(ctx: Ctx, input: NoteIdInput): Promise<Note> {
  const { id } = parse(noteIdInputSchema, input);
  return withAgency(ctx.db, ctx.actor.agencyId, async (tx) => {
    const note = await deleteNoteById(tx, id);
    if (!note) throw new NotFoundError("note.not_found");
    return note;
  });
}
