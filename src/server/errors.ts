import { z } from "zod";

/** A business error: the service throws a code, the adapter turns it into a French sentence. */
export class DomainError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = new.target.name;
  }
}

/** Missing, or invisible to the actor: both answer the same. */
export class NotFoundError extends DomainError {}

/** Invalid input; `fieldErrors` holds Zod issue codes per field, never a sentence. */
export class ValidationError extends DomainError {
  readonly fieldErrors: Record<string, string[]>;

  constructor(error: z.ZodError) {
    super("validation.invalid");
    this.fieldErrors = z.flattenError(error, (issue) => issue.code).fieldErrors as Record<string, string[]>;
  }
}

/** Forbidden transition, duplicate. */
export class ConflictError extends DomainError {}

export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

// The one place a code becomes French, for Server Actions.
const messages: Record<string, string> = {
  "validation.invalid": "Le formulaire contient des erreurs.",
  "note.not_found": "Cette note est introuvable.",
  "note.invalid_transition": "Ce changement de statut n'est pas possible.",
  "note.not_editable": "Seule une note en brouillon peut être modifiée.",
};

const fieldMessages: Record<string, string> = {
  invalid_type: "Ce champ est obligatoire.",
  too_small: "Ce champ est obligatoire.",
  too_big: "Ce champ est trop long.",
};

/** Translates a domain error into an `ActionResult`; any other error is rethrown to `error.tsx`. */
export function toActionResult(error: unknown): {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
} {
  if (!(error instanceof DomainError)) throw error;
  const result = { ok: false as const, error: messages[error.code] ?? "Une erreur est survenue." };
  if (!(error instanceof ValidationError)) return result;
  const fieldErrors = Object.fromEntries(
    Object.entries(error.fieldErrors).map(([field, codes]) => [
      field,
      codes.map((code) => fieldMessages[code] ?? "Valeur invalide."),
    ]),
  );
  return { ...result, fieldErrors };
}
