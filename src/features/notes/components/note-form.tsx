"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { createNoteAction } from "../notes.actions";

export function NoteForm() {
  const [, action, pending] = useActionState(createNoteAction, null);
  return (
    <form action={action}>
      <input name="title" data-testid="note-title-input" />
      <textarea name="body" data-testid="note-body-input" />
      <Button type="submit" disabled={pending} data-testid="note-submit">
        Enregistrer
      </Button>
    </form>
  );
}
