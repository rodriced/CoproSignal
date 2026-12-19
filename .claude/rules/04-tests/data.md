---
paths:
  - "**/*.repository.test.ts"
  - "**/src/server/db/**/*.test.ts"
---
# tests — data (repositories, real Postgres)

- The only tests on a real database besides `policy.md`, and only for what no reading catches: the tenant or ownership clause of each query, the idempotency ordering of a replayed mutation (jobs), a SQL aggregate (s49). An integration test is justified by SQL, never by convenience.
- Local Postgres 17, runtime role `coprosignal_app`, a random `agencyId` per test, no cleanup.
- Calls the repository directly inside `withAgency`, never through the service — the service would refuse upstream and the clause would never be reached.
- Not tested here: business rules → `services.md`; who sees what → `policy.md`.
- Trap: hand-written SQL in the test instead of a call to the repository (shape 1 of the testing doctrine) — it tests the database, not the repository.

Example (illustrative; what justifies the integration: RLS):

```ts
it("AC7 — a row of another agency is invisible even by id", async () => {
  const id = await withAgency(db, agencyA, (tx) => insertIncident(tx, anIncidentRow()));
  expect(await withAgency(db, agencyB, (tx) => findIncident(tx, id))).toBeUndefined();
});
```

Anchor: — (no repository yet; the first story sets one)
