---
paths:
  - "**/*.actions.test.ts"
  - "**/src/app/**/route.test.ts"
  - "**/src/features/mcp/**/*.test.ts"
  - "**/src/server/jobs/**/*.test.ts"
---
# tests — adapters (Server Actions, route handlers, MCP tools, job handlers)

- Only what the service does not do: parsing the `FormData` or payload, a typed error becoming an `ActionResult` / a 404 / an MCP error code, user content returned as data fields for MCP (C03).
- A refusal becomes the adapter's refusal response, verified once per adapter — never per role, never per rule.
- Service mocked (`vi.mock`), `requireActor` mocked.
- Not tested here: rules → `services.md`; rights → `policy.md`; rendering → `e2e.md` and the UI check.

Example (code, `src/server/jobs/tick.test.ts`):

```ts
it("refuses a wrong secret, a missing header, or an environment without a secret", () => {
  expect(isAuthorizedTick(`Bearer ${secret}x`, secret)).toBe(false);
  expect(isAuthorizedTick(null, secret)).toBe(false);
});
```

Anchor: src/server/jobs/tick.test.ts
