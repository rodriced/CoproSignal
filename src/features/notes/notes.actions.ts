"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActor } from "@/server/auth/actor";
import { referenceCrudEnabled } from "@/server/env";
import { NotFoundError, toActionResult, type ActionResult } from "@/server/errors";
import { appDatabase } from "@/server/runtime";
import { archiveNote, createNote, deleteNote, publishNote, unpublishNote, updateNote } from "./notes.service";

type Ctx = Parameters<typeof createNote>[0]; // the services' context: { db, actor }

/**
 * The shared steps of every note action: the ADR 021 gate (an action is reachable by its id even
 * when the pages answer 404), the actor resolved again (never an id sent by the client), the
 * service call, the error translated, then the revalidation and the redirect.
 */
async function runNoteAction(
  work: (ctx: Ctx) => Promise<{ id: string }>,
  target: (id: string) => string,
): Promise<ActionResult<never>> {
  if (!referenceCrudEnabled()) return toActionResult(new NotFoundError("note.not_found"));
  const actor = await requireActor();
  let id: string;
  try {
    // No Conform yet: the service's Zod schema is the only validation (forms.md).
    ({ id } = await work({ db: appDatabase(), actor }));
  } catch (error) {
    return toActionResult(error); // code → French sentence; an unknown error is rethrown
  }
  revalidatePath("/notes");
  revalidatePath(`/notes/${id}`);
  redirect(target(id)); // outside try: redirect throws NEXT_REDIRECT
}

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "");
const toNote = (id: string) => `/notes/${id}`;

export async function createNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  return runNoteAction(
    (ctx) => createNote(ctx, { title: field(formData, "title"), body: field(formData, "body") }),
    toNote,
  );
}

export async function updateNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  return runNoteAction(
    (ctx) =>
      updateNote(ctx, {
        id: field(formData, "id"),
        title: field(formData, "title"),
        body: field(formData, "body"),
      }),
    toNote,
  );
}

export async function publishNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  // The adapter reads the clock; the service receives it (injected `now`).
  return runNoteAction((ctx) => publishNote(ctx, { id: field(formData, "id") }, new Date()), toNote);
}

export async function unpublishNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  return runNoteAction((ctx) => unpublishNote(ctx, { id: field(formData, "id") }), toNote);
}

export async function archiveNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  return runNoteAction((ctx) => archiveNote(ctx, { id: field(formData, "id") }), toNote);
}

export async function deleteNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  return runNoteAction(
    (ctx) => deleteNote(ctx, { id: field(formData, "id") }),
    () => "/notes",
  );
}
