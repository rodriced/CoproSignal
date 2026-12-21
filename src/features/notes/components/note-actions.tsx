"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  archiveNoteAction,
  deleteNoteAction,
  publishNoteAction,
  unpublishNoteAction,
} from "../notes.actions";
import { canEdit, canTransition, type NoteStatus } from "../notes.rules";

type NoteAction = typeof publishNoteAction;

/** One button posting the note id to its Server Action; shows the action's refusal, if any. */
function NoteActionButton({
  noteId,
  action: serverAction,
  label,
  testId,
  variant = "outline",
}: {
  noteId: string;
  action: NoteAction;
  label: string;
  testId: string;
  variant?: "outline" | "destructive";
}) {
  const [result, action, pending] = useActionState(serverAction, null);
  return (
    <form action={action} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={noteId} />
      <Button type="submit" variant={variant} disabled={pending} data-testid={testId}>
        {label}
      </Button>
      {result?.ok === false && (
        <p role="alert" className="text-sm text-destructive">
          {result.error}
        </p>
      )}
    </form>
  );
}

/** The actions a note's status allows, read from notes.rules.ts; the service checks them again. */
export function NoteActions({ noteId, status }: { noteId: string; status: NoteStatus }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      {canEdit(status) && (
        <Link
          href={`/notes/${noteId}/edit`}
          data-testid="note-edit"
          className="inline-flex h-8 items-center text-sm font-medium underline underline-offset-4"
        >
          Modifier
        </Link>
      )}
      {canTransition(status, "published") && (
        <NoteActionButton noteId={noteId} action={publishNoteAction} label="Publier" testId="note-publish" />
      )}
      {canTransition(status, "draft") && (
        <NoteActionButton
          noteId={noteId}
          action={unpublishNoteAction}
          label="Dépublier"
          testId="note-unpublish"
        />
      )}
      {canTransition(status, "archived") && (
        <NoteActionButton noteId={noteId} action={archiveNoteAction} label="Archiver" testId="note-archive" />
      )}
      <NoteActionButton
        noteId={noteId}
        action={deleteNoteAction}
        label="Supprimer"
        testId="note-delete"
        variant="destructive"
      />
    </div>
  );
}
