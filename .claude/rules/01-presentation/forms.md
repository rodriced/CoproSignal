---
paths:
  - "**/*.actions.ts"
  - "**/*.input.ts"
  - "**/src/features/**/components/**"
---
# presentation — forms and Server Actions

- `*.actions.ts` and `components/` are adapters: they pass `{ db: appDatabase(), actor }` (`@/server/runtime`) and translate typed errors; never `@/server/db`, `drizzle-orm`, `pg`, pg-boss or a repository (enforced by ESLint).
- Every write is a Server Action. It resolves the actor again (`requireActor()`), never trusting a user or agency id sent by the client, calls the service, returns `ActionResult<T> = { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]> }`, then `revalidatePath` / `redirect`.
- One Zod input schema per form, in `<feature>.input.ts` (isomorphic): immediate client validation, `parseWithZod` in the action (converts `FormData` strings to numbers, dates, booleans, arrays), and the service validates again (it is the authority).
- Forms use Conform (`@conform-to/react` + `@conform-to/zod/v4`) on `<form action>` + Server Action; Conform wires field errors and `aria-*` attributes. It is installed by the first story that has a form, with an ADR (added dependency); until then, nothing.

Anchor: — (no form yet)
