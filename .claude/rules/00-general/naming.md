---
paths:
  - "**/src/**"
---
# general — naming and module boundaries

- One folder per feature, kebab-case: `<feature>.service.ts`, `<feature>.schema.ts`, `<feature>.actions.ts`, `components/`; `<feature>.repository.ts` as soon as a service reads or writes (ADR 020).
- Files are kebab-case. Components are PascalCase, one exported component per file.
- Service functions are verb + noun (`listIncidents`, `createIncident`); Server Actions are `<verb><Noun>Action` (`createIncidentAction`).
- An input schema is `<x>InputSchema`, its type `type XInput = z.infer<typeof xInputSchema>`.
- A helper specific to one feature stays in that feature's folder; no catch-all `utils.ts` (`src/lib/utils.ts` only re-exports shadcn's `cn`).
- A feature imports from another feature only its service or its tables (`*.schema.ts`), never its actions nor its components.

Anchor: src/server/storage/local-disk-storage.ts
