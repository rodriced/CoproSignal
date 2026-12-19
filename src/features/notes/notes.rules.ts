// Pure: no database, no "server-only" — a client component may import the NoteStatus type.
export const noteStatuses = ["draft", "published", "archived"] as const;
export type NoteStatus = (typeof noteStatuses)[number];

const transitions: Record<NoteStatus, readonly NoteStatus[]> = {
  draft: ["published"],
  published: ["archived"],
  archived: [],
};

export function canTransition(from: NoteStatus, to: NoteStatus): boolean {
  return transitions[from].includes(to);
}
