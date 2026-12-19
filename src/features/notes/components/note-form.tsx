"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { createNoteAction } from "../notes.actions";

const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

export function NoteForm() {
  const [result, action, pending] = useActionState(createNoteAction, null);
  const fieldErrors = result?.ok === false ? result.fieldErrors : undefined;

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="note-title" className="text-sm font-medium">
          Titre
        </label>
        <input
          id="note-title"
          name="title"
          data-testid="note-title-input"
          aria-invalid={fieldErrors?.title ? true : undefined}
          aria-describedby={fieldErrors?.title ? "note-title-error" : undefined}
          className={field}
        />
        {fieldErrors?.title && (
          <p id="note-title-error" className="text-sm text-destructive">
            {fieldErrors.title.join(" ")}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="note-body" className="text-sm font-medium">
          Contenu
        </label>
        <textarea
          id="note-body"
          name="body"
          rows={6}
          data-testid="note-body-input"
          aria-invalid={fieldErrors?.body ? true : undefined}
          aria-describedby={fieldErrors?.body ? "note-body-error" : undefined}
          className={field}
        />
        {fieldErrors?.body && (
          <p id="note-body-error" className="text-sm text-destructive">
            {fieldErrors.body.join(" ")}
          </p>
        )}
      </div>
      {result?.ok === false && (
        <p role="alert" className="text-sm text-destructive">
          {result.error}
        </p>
      )}
      <Button type="submit" disabled={pending} data-testid="note-submit" className="self-start">
        Enregistrer
      </Button>
    </form>
  );
}
