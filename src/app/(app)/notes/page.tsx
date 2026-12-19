import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NoteList } from "@/features/notes/components/note-list";
import { listNotes } from "@/features/notes/notes.service";
import { requireActor } from "@/server/auth/actor";
import { referenceCrudEnabled } from "@/server/env";
import { appDatabase } from "@/server/runtime";

export default function NotesPage() {
  // Checked while the build prerenders the page, so a closed flag is a real 404 (ADR 021).
  if (!referenceCrudEnabled()) notFound();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Notes</h1>
        <Link href="/notes/new" className="text-sm font-medium underline underline-offset-4">
          Nouvelle note
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement…</p>}>
        <Notes />
      </Suspense>
    </main>
  );
}

async function Notes() {
  const actor = await requireActor();
  return <NoteList notes={await listNotes({ db: appDatabase(), actor })} />;
}
