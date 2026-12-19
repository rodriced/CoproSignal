import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { Note } from "../notes.schema";
import { noteStatusLabel } from "./note-status";

export function NoteList({ notes }: { notes: Pick<Note, "id" | "title" | "status" | "updatedAt">[] }) {
  if (notes.length === 0) return <p className="text-sm text-muted-foreground">Aucune note pour le moment.</p>;
  return (
    <ul className="flex flex-col divide-y">
      {notes.map((note) => (
        <li key={note.id} data-testid={`note-row-${note.id}`} className="flex flex-col gap-1 py-3">
          <Link href={`/notes/${note.id}`} className="font-medium underline-offset-4 hover:underline">
            {note.title}
          </Link>
          <span className="text-sm text-muted-foreground">
            {noteStatusLabel[note.status]} · {formatDateTime(note.updatedAt)}
          </span>
        </li>
      ))}
    </ul>
  );
}
