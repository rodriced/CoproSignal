---
paths:
  - "**/e2e/**"
---
# tests — end-to-end (Playwright)

- At most one spec per story (`e2e/<id>.spec.ts`), one scenario, one effect observed from outside: a URL reached, a row read back after reload, an HTTP status.
- Seed accounts only; select by accessible role or `data-testid`, never by copy that can change.
- Runs once, at ship, against a production build on the story's port, on chromium: the story's specs plus `e2e/smoke.spec.ts`.
- A story does not edit another story's spec.
- Not tested here: roles → `policy.md`; viewports → UI check; a visible label is not an assertion; components — no component test unless it meets the testing doctrine's three conditions.

Example (code, `e2e/smoke.spec.ts`):

```ts
const manifest = await request.get("/manifest.webmanifest");
expect(manifest.ok()).toBe(true);
expect((await manifest.json()).name).toBe("CoproSignal");
```

Anchor: e2e/smoke.spec.ts
