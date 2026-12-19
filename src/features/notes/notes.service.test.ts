import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Actor } from "@/server/auth/actor";
import type { Database } from "@/server/db/client";
import { ValidationError } from "@/server/errors";
import { insertNote } from "./notes.repository";
import { createNote } from "./notes.service";

vi.mock("./notes.repository");
vi.mock("@/server/db/tenant", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/db/tenant")>()),
  withAgency: (_db: unknown, _agencyId: string, work: (tx: object) => unknown) => work({}),
}));

const db = {} as Database; // never queried: the repository is mocked
const actor: Actor = {
  userId: "7c1f3a52-4d8e-4b6a-9f21-0a5e8d3c6b14",
  agencyId: "2b9e6d41-8a3f-4c7e-b5d2-6f1a0c9e8b37",
  roles: [],
};

describe("notes service", () => {
  beforeEach(() => vi.clearAllMocks()); // no clearMocks in vitest.config.ts

  it("AC1 — a valid note is stored as a draft, authored by the actor in the actor's agency", async () => {
    await createNote({ db, actor }, { title: "Fuite parking", body: "Niveau -1, place 12" });

    expect(insertNote).toHaveBeenCalledWith(expect.anything(), {
      title: "Fuite parking",
      body: "Niveau -1, place 12",
      status: "draft",
      authorId: actor.userId,
      agencyId: actor.agencyId,
    });
  });

  it("AC4 — a missing title is a field error and nothing is written", async () => {
    const attempt = createNote({ db, actor }, { title: "", body: "Niveau -1, place 12" });

    await expect(attempt).rejects.toBeInstanceOf(ValidationError);
    await expect(attempt).rejects.toMatchObject({ fieldErrors: { title: expect.any(Array) } });
    expect(insertNote).not.toHaveBeenCalled();
  });
});
