---
paths:
  - "**/src/server/auth/access-policy.test.ts"
  - "**/src/server/auth/ability*.ts"
---
# tests — access policy (the role matrix, once)

- The role matrix is tested here and nowhere else: P01–P27 of `strategie.md`, as one `it.each` case table (actor × object × expected), on list, detail by id and file link.
- Real local Postgres, runtime role `coprosignal_app`: the SQL justifies the integration — the policy produces the SQL filter (`rulesToAST` → `@ucast/sql`), and a test of `can()` alone would stay green if that translation broke.
- A random `agencyId` per file; fixtures built through the code, never with hand-written SQL.
- A story that adds a row to the "Who sees it" table adds a case here, never in its own test file.
- Not tested here: business rules → `services.md`; a refusal becoming a 404 → `adapters.md` (once per adapter); RLS isolation of one particular query → `data.md`.
- The paths above are provisional: CASL lands with s03, which confirms the file names.

Example (illustrative — CASL is not there yet):

```ts
it.each([
  ["AC6 — a neighbour does not see a private unit incident", paul, privateIncidentOfMarie, false],
  ["AC2 — a building resident sees its common-area incident", marie, hallBIncident, true],
])("%s", async (_, actor, incident, visible) => {
  const ids = (await listVisibleIncidents({ db, actor })).map((i) => i.id);
  expect(ids.includes(incident.id)).toBe(visible);
});
```

Anchor: — (lands with s03)
