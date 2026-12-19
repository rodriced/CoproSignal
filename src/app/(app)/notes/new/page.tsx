import { notFound } from "next/navigation";
import { NoteForm } from "@/features/notes/components/note-form";
import { referenceCrudEnabled } from "@/server/env";

export default function NewNotePage() {
  // Checked while the build prerenders the page, so a closed flag is a real 404 (ADR 021).
  if (!referenceCrudEnabled()) notFound();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Nouvelle note</h1>
      <NoteForm />
    </main>
  );
}
