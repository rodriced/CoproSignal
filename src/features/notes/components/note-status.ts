import type { NoteStatus } from "../notes.rules";

/** The only place a note status becomes French. */
export const noteStatusLabel: Record<NoteStatus, string> = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
};
