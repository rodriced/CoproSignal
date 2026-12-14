---
paths:
  - "**/src/**"
---
# general — typed errors and their translation

- Domain errors live in `src/server/errors.ts`: `DomainError` (carries a `code`) and its subclasses `NotFoundError`, `ValidationError` (carries Zod field errors), `ConflictError` (forbidden transition, duplicate).
- A CASL refusal throws `NotFoundError`: an invisible object answers exactly like a missing one.
- A service throws **codes**, never a French sentence; the adapter turns the code into the user message.
- Translation happens in one place per adapter kind: `toActionResult()` for Server Actions, `notFound()` for pages, `errorResponse()` for route handlers.
- An unknown error is rethrown to the route group's `error.tsx`, never shown raw to the user.

Anchor: — (`src/server/errors.ts` arrives with the first story that throws a domain error)
