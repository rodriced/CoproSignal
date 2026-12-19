---
paths:
  - "**/*.rules.test.ts"
  - "**/src/lib/**/*.test.ts"
  - "**/src/server/storage/signed-link.test.ts"
---
# tests — pure rules

- Pure functions, no database and no mock: transitions, delays (injected `now`), majorities, file limits, SIRET.
- A transition table: the legal transitions plus one representative refusal, never every ordered pair.
- Not tested here: who may trigger the transition → `policy.md`; saving it → `services.md`, then `data.md` if a SQL clause is involved.

Example (code, `src/server/storage/signed-link.test.ts`):

```ts
it("refuses an expired link", () => {
  const link = signFileLink("incidents/42/photo.jpg", inFiveMinutes, secret);
  expect(verifyFileLink(link, new Date("2026-12-10T10:05:00Z"), secret)).toBeNull();
});
```

Anchor: src/server/storage/signed-link.test.ts
