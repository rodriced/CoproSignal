import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NoteForm } from "@/features/notes/components/note-form";
import { canEdit } from "@/features/notes/notes.rules";
import { getNote } from "@/features/notes/notes.service";
import { requireActor } from "@/server/auth/actor";
import { referenceCrudEnabled } from "@/server/env";
import { NotFoundError, ValidationError } from "@/server/errors";
import { appDatabase } from "@/server/runtime";

// Not async: params is request data, awaited below the Suspense boundary (cacheComponents).
export default function EditNotePage({ params }: PageProps<"/notes/[noteId]/edit">) {
  // Checked while the build prerenders the page, so a closed flag is a real 404 (ADR 021).
  if (!referenceCrudEnabled()) notFound();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Modifier la note</h1>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement…</p>}>
        <EditNote params={params} />
      </Suspense>
    </main>
  );
}

async function EditNote({ params }: { params: PageProps<"/notes/[noteId]/edit">["params"] }) {
  const { noteId } = await params;
  const actor = await requireActor();
  const note = await getNote({ db: appDatabase(), actor }, { id: noteId }).catch((error) => {
    // Missing, of another agency (RLS) or not even a UUID: all answer as not found.
    if (error instanceof NotFoundError || error instanceof ValidationError) notFound();
    throw error;
  });
  if (!canEdit(note.status)) {
    // The service refuses it anyway (note.not_editable); the page says why before any typing.
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm">Seule une note en brouillon peut être modifiée.</p>
        <Link href={`/notes/${note.id}`} className="text-sm underline underline-offset-4">
          Retour à la note
        </Link>
      </div>
    );
  }
  return <NoteForm note={{ id: note.id, title: note.title, body: note.body }} />;
}
