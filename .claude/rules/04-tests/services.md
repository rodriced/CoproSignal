---
paths:
  - "**/*.service.test.ts"
---
# tests — services (repository mocked, ADR 020)

- Tests the business rule the service owns: one nominal case, one refusal per rule it owns. No database.
- Mocks: the repository (`vi.mock("./<feature>.repository")`); `withAgency` mocked to call `work(fakeTx)`; integrations through their fakes (`src/server/integrations/<x>/`) and an in-memory `FileStorage`, passed as parameters. The policy is the real one (pure) with an authorized actor.
- Asserts what the service asks of the repository: the arguments it passes, and no write on a refusal.
- Not tested here: the role matrix → `policy.md`; SQL clauses (tenant, filter, idempotency) → `data.md`; error translation → `adapters.md`.
- Trap: a mock that replays the clause instead of evaluating it (shape 6 of the testing doctrine). A mocked repository returns data; it never decides.

Example (illustrative, s05 AC2):

```ts
vi.mock("./incidents.repository");
vi.mock("@/server/db/tenant", () => ({ withAgency: (_db, _agencyId, work) => work({}) }));

it("AC2 — a status change without comment is refused and nothing is saved", async () => {
  vi.mocked(findIncident).mockResolvedValue(anIncident({ status: "reported" }));
  await expect(
    updateIncidentStatus({ db, actor: manager }, { id, to: "qualified", comment: "" }, now),
  ).rejects.toThrow(ValidationError);
  expect(saveStatusChange).not.toHaveBeenCalled();
});
```

Anchor: — (no feature yet; the first story sets one)
