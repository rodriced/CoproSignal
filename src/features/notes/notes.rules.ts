export const noteStatuses = ["draft", "published", "archived"] as const;
export type NoteStatus = (typeof noteStatuses)[number];

export function canTransition(from: NoteStatus, to: NoteStatus): boolean {
  void from;
  void to;
  return false;
}
