import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Actor } from "@/server/auth/actor";
import type { Database } from "@/server/db/client";
import { ConflictError, NotFoundError, ValidationError } from "@/server/errors";
import type { NoteStatus } from "./notes.rules";
import type { Note } from "./notes.schema";
import { deleteNoteById, insertNote, selectNoteForUpdate, updateNoteById } from "./notes.repository";
import {
  createNote,
  deleteNote,
  publishNote,
  unpublishNote,
  updateNote,
} from "./notes.service";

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

const noteId = "5d2c8e71-3b4a-4f9e-a6c1-8e7d0b2f4a93";
const now = new Date("2026-12-21T09:30:00.000Z");

function storedNote(status: NoteStatus): Note {
  return {
    id: noteId,
    agencyId: actor.agencyId,
    authorId: actor.userId,
    title: "Fuite parking",
    body: "Niveau -1, place 12",
    status,
    publishedAt: status === "draft" ? null : new Date("2026-12-20T08:00:00.000Z"),
    createdAt: new Date("2026-12-20T07:00:00.000Z"),
    updatedAt: new Date("2026-12-20T08:00:00.000Z"),
  };
}

describe("notes service — update, status, delete", () => {
  beforeEach(() => vi.clearAllMocks());

  it("AC6 — a draft is updated; a published note cannot be updated and nothing is written", async () => {
    vi.mocked(selectNoteForUpdate).mockResolvedValueOnce(storedNote("published"));
    await expect(
      updateNote({ db, actor }, { id: noteId, title: "Nouveau titre", body: "Nouveau contenu" }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(updateNoteById).not.toHaveBeenCalled();

    vi.mocked(selectNoteForUpdate).mockResolvedValueOnce(storedNote("draft"));
    vi.mocked(updateNoteById).mockResolvedValueOnce(storedNote("draft"));
    await updateNote({ db, actor }, { id: noteId, title: "Nouveau titre", body: "Nouveau contenu" });
    expect(updateNoteById).toHaveBeenCalledWith(expect.anything(), noteId, {
      title: "Nouveau titre",
      body: "Nouveau contenu",
    });
  });

  it("AC7 — publishing sets published and published_at = now; an archived note is refused, nothing written", async () => {
    vi.mocked(selectNoteForUpdate).mockResolvedValueOnce(storedNote("archived"));
    await expect(publishNote({ db, actor }, { id: noteId }, now)).rejects.toBeInstanceOf(ConflictError);
    expect(updateNoteById).not.toHaveBeenCalled();

    vi.mocked(selectNoteForUpdate).mockResolvedValueOnce(storedNote("draft"));
    vi.mocked(updateNoteById).mockResolvedValueOnce(storedNote("published"));
    await publishNote({ db, actor }, { id: noteId }, now);
    expect(updateNoteById).toHaveBeenCalledWith(expect.anything(), noteId, {
      status: "published",
      publishedAt: now,
    });
  });

  it("AC11 — unpublishing returns a published note to draft with published_at cleared; a draft is refused, nothing written", async () => {
    vi.mocked(selectNoteForUpdate).mockResolvedValueOnce(storedNote("draft"));
    await expect(unpublishNote({ db, actor }, { id: noteId })).rejects.toBeInstanceOf(ConflictError);
    expect(updateNoteById).not.toHaveBeenCalled();

    vi.mocked(selectNoteForUpdate).mockResolvedValueOnce(storedNote("published"));
    vi.mocked(updateNoteById).mockResolvedValueOnce(storedNote("draft"));
    await unpublishNote({ db, actor }, { id: noteId });
    expect(updateNoteById).toHaveBeenCalledWith(expect.anything(), noteId, {
      status: "draft",
      publishedAt: null,
    });
  });

  it("AC8 — deleting removes the note; deleting an unknown id is not found", async () => {
    vi.mocked(deleteNoteById).mockResolvedValueOnce(undefined);
    await expect(deleteNote({ db, actor }, { id: noteId })).rejects.toBeInstanceOf(NotFoundError);

    vi.mocked(deleteNoteById).mockResolvedValueOnce(storedNote("published"));
    await expect(deleteNote({ db, actor }, { id: noteId })).resolves.toMatchObject({ id: noteId });
    expect(deleteNoteById).toHaveBeenLastCalledWith(expect.anything(), noteId);
  });
});
