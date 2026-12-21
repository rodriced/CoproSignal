import { formatDateTime } from "@/lib/format";
import type { Note } from "../notes.schema";
import { NoteActions } from "./note-actions";
import { noteStatusLabel } from "./note-status";

export function NoteDetail({ note }: { note: Pick<Note, "id" | "title" | "body" | "status" | "updatedAt"> }) {
  return (
    <article className="flex flex-col gap-3">
      <h1 data-testid="note-title" className="text-2xl font-semibold">
        {note.title}
      </h1>
      <p className="text-sm text-muted-foreground">
        <span data-testid="note-status">{noteStatusLabel[note.status]}</span> ·{" "}
        {formatDateTime(note.updatedAt)}
      </p>
      <p className="whitespace-pre-line">{note.body}</p>
      <NoteActions noteId={note.id} status={note.status} />
    </article>
  );
}
