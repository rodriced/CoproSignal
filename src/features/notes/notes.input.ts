import { z } from "zod";

// Isomorphic: the form, the action and the service share it. No French here: Zod issue codes
// are translated by the adapter (toActionResult).
export const createNoteInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(5000),
});
export type CreateNoteInput = z.infer<typeof createNoteInputSchema>;

export const noteIdInputSchema = z.object({ id: z.uuid() });
export type NoteIdInput = z.infer<typeof noteIdInputSchema>;

export const updateNoteInputSchema = createNoteInputSchema.extend({ id: z.uuid() });
export type UpdateNoteInput = z.infer<typeof updateNoteInputSchema>;
