"use server";

import type { ActionResult } from "@/server/errors";

export async function createNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never> | null> {
  void formData;
  return null;
}
