"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActor } from "@/server/auth/actor";
import { referenceCrudEnabled } from "@/server/env";
import { NotFoundError, toActionResult, type ActionResult } from "@/server/errors";
import { appDatabase } from "@/server/runtime";
import { createNote } from "./notes.service";

export async function createNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  // The action is reachable by its id even when the pages answer 404: same gate (ADR 021).
  if (!referenceCrudEnabled()) return toActionResult(new NotFoundError("note.not_found"));
  const actor = await requireActor(); // never an id sent by the client
  let id: string;
  try {
    // No Conform yet: the service's Zod schema is the only validation (forms.md).
    ({ id } = await createNote(
      { db: appDatabase(), actor },
      { title: String(formData.get("title") ?? ""), body: String(formData.get("body") ?? "") },
    ));
  } catch (error) {
    return toActionResult(error); // code → French sentence; an unknown error is rethrown
  }
  revalidatePath("/notes");
  redirect(`/notes/${id}`); // outside try: redirect throws NEXT_REDIRECT
}
