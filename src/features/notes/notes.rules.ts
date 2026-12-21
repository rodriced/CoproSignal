// Pure: no database, no "server-only" — a client component may import the NoteStatus type.
export const noteStatuses = ["draft", "published", "archived"] as const;
export type NoteStatus = (typeof noteStatuses)[number];

const transitions: Record<NoteStatus, readonly NoteStatus[]> = {
  draft: ["published"],
  published: ["draft", "archived"], // back to draft: the only way to edit a published note
  archived: [],
};

export function canTransition(from: NoteStatus, to: NoteStatus): boolean {
  return transitions[from].includes(to);
}

/** Only a draft is edited; a published note is unpublished first, an archived one never again. */
export function canEdit(status: NoteStatus): boolean {
  return status === "draft";
}
