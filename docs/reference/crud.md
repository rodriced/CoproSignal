# CRUD de référence — de la route à la base

> **Entité fictive, hors périmètre : ne pas créer. Copier la forme, pas le contenu.**

Ce guide montre, pour une entité inventée `Note`, où va chaque fichier d'un CRUD et quelle
règle de `.claude/rules/` il applique, dans l'ordre où une story les écrit. Aucun de ces
fichiers n'existe ni ne doit exister : `notes` n'est pas dans le PRD.

`Note` : `title`, `body`, `status` (`draft` → `published` → `archived`), `authorId`,
horodatages. Règle d'accès illustrée : l'auteur lit et modifie son brouillon ; tout le cabinet
lit une note publiée ; le gestionnaire publie, archive et supprime.

**Lire les annotations.** Les symboles présentés sans annotation existent dans `src/`
(`withAgency`, `agencyIsolationPolicy`, `appDatabase`, `workerDatabase`, `serverEnv`,
`Database`, `Transaction`). Les autres sont annotés :

| Annotation | Sens |
|---|---|
| `// lands with s01` | `requireActor()`, `Actor`, les noms de rôle (`src/server/auth/actor.ts`) |
| `// lands with s03` | CASL : `defineAbilityFor`, `subject`, `accessibleWhere` (ADR 004) |
| `// lands with the first story that needs it` | `src/server/errors.ts`, `toActionResult`, `ActionResult`, `src/lib/format.ts`, `src/server/logger.ts`, composants shadcn non installés |
| `// ADR needed (Conform)` | `@conform-to/react`, `@conform-to/zod/v4` : dépendance ajoutée, donc un ADR |
| `// unverified: …` | syntaxe non vérifiée sur une documentation (voir ci-dessous) |

Les noms annotés sont des propositions : la story qui crée le symbole fixe son nom réel, et ce
guide se corrige alors.

**Sources de syntaxe.** Drizzle 0.45.4 : déclarations de types installées
(`node_modules/drizzle-orm`). Next 16.5.1 : documentation livrée dans
`node_modules/next/dist/docs` (`page.md`, `redirect.md`, `caching.md`, `mutating-data.md`).
Context7 n'était pas disponible lors de la rédaction ; CASL et Conform ne sont pas installés :
leurs lignes portent `// unverified`.

## 1. Arborescence

Règle : [naming](../../.claude/rules/00-general/naming.md).

```text
src/features/notes/
  notes.schema.ts          table + enum (réexportée dans src/server/db/schema.ts)
  notes.input.ts           schémas Zod des formulaires (isomorphe)
  notes.rules.ts           transitions de statut, pures
  notes.rules.test.ts
  notes.repository.ts      requêtes Drizzle sur le tx (ADR 020)
  notes.repository.test.ts
  notes.service.ts         listNotes, getNote, createNote, updateNote, publishNote, deleteNote
  notes.service.test.ts
  notes.actions.ts         createNoteAction, updateNoteAction, publishNoteAction, deleteNoteAction
  components/
    note-list.tsx          serveur
    note-detail.tsx        serveur
    note-form.tsx          "use client"
    note-status.ts         libellés français des statuts
src/app/(app)/notes/
  page.tsx                 /notes
  new/page.tsx             /notes/new
  [noteId]/page.tsx        /notes/[noteId]
drizzle/NNNN_<généré>.sql   pnpm db:generate
drizzle/NNNN_notes-force-rls.sql
e2e/<story-id>.spec.ts
```

`notes.repository.ts` existe dès que le service lit ou écrit (ADR 020) : le service ne contient
aucune requête Drizzle, ce qui permet de le tester repository mocké.

## 2. Données — `notes.schema.ts` et `notes.repository.ts`

Règles : [schema](../../.claude/rules/03-data/schema.md), [db](../../.claude/rules/03-data/db.md).

```ts
import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { agencyIsolationPolicy } from "@/server/db/tenant";
import { noteStatuses } from "./notes.rules";

export const noteStatus = pgEnum("note_status", noteStatuses);

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    agencyId: uuid("agency_id").notNull(), // FK to the agencies table: lands with s01
    authorId: uuid("author_id").notNull(), // FK to the users table: lands with s01
    title: text("title").notNull(),
    body: text("body").notNull(),
    status: noteStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  () => [agencyIsolationPolicy("notes")],
).enableRLS();

export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;
```

Réexport, une ligne dans `src/server/db/schema.ts` :

```ts
export * from "@/features/notes/notes.schema";
```

Migrations : `pnpm db:generate` (table, enum, politique), puis
`pnpm drizzle-kit generate --custom --name=notes-force-rls` et, dans le fichier vide créé :

```sql
ALTER TABLE "notes" FORCE ROW LEVEL SECURITY;
```

Aucun `GRANT` : `drizzle/0000_roles.sql` donne déjà par défaut `SELECT, INSERT, UPDATE,
DELETE` aux deux rôles d'exécution sur toute nouvelle table. Une migration commitée sur `dev`
ne se modifie plus.

Le repository, `src/features/notes/notes.repository.ts` — toutes les requêtes de la feature,
chacune sur le `tx` reçu du service :

```ts
import "server-only"; // unverified: server-only (Next 16.5 docs call the package optional; not checked here)
import { desc, eq, type SQL } from "drizzle-orm";
import type { Transaction } from "@/server/db/client";
import { notes, type NewNote, type Note } from "./notes.schema";

/** `visible` is the CASL filter built by the service; the repository never writes one. */
export function selectNotes(tx: Transaction, visible: SQL | undefined): Promise<Note[]> {
  return tx.select().from(notes).where(visible).orderBy(desc(notes.updatedAt));
}

export async function selectNote(tx: Transaction, id: string): Promise<Note | undefined> {
  const [note] = await tx.select().from(notes).where(eq(notes.id, id));
  return note;
}

export async function selectNoteForUpdate(tx: Transaction, id: string): Promise<Note | undefined> {
  const [note] = await tx.select().from(notes).where(eq(notes.id, id)).for("update");
  return note;
}

export async function insertNote(tx: Transaction, values: NewNote): Promise<Note> {
  const [note] = await tx.insert(notes).values(values).returning();
  return note;
}

export async function updateNoteById(tx: Transaction, id: string, patch: Partial<NewNote>): Promise<Note> {
  const [note] = await tx.update(notes).set(patch).where(eq(notes.id, id)).returning();
  return note;
}

export async function deleteNoteById(tx: Transaction, id: string): Promise<void> {
  await tx.delete(notes).where(eq(notes.id, id));
}
```

Aucune transaction ouverte, aucune règle métier, aucun filtre de visibilité écrit à la main :
le repository exécute ce que le service lui demande. Pas de repository générique (une fonction
par besoin des services).

## 3. Entrée — `src/features/notes/notes.input.ts`

Règles : [forms](../../.claude/rules/01-presentation/forms.md), [naming](../../.claude/rules/00-general/naming.md).

```ts
import { z } from "zod";

export const createNoteInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(5000),
});
export type CreateNoteInput = z.infer<typeof createNoteInputSchema>;

export const updateNoteInputSchema = createNoteInputSchema.extend({ id: z.uuid() });
export type UpdateNoteInput = z.infer<typeof updateNoteInputSchema>;

export const noteIdInputSchema = z.object({ id: z.uuid() });
export type NoteIdInput = z.infer<typeof noteIdInputSchema>;
```

Isomorphe (Zod seul) : le formulaire, l'action et le service l'importent. Pas de message
français dans le schéma : les codes Zod sont traduits côté présentation.

## 4. Règles pures — `src/features/notes/notes.rules.ts`

Règle : [services](../../.claude/rules/02-services/services.md).

```ts
export const noteStatuses = ["draft", "published", "archived"] as const;
export type NoteStatus = (typeof noteStatuses)[number];

const transitions: Record<NoteStatus, readonly NoteStatus[]> = {
  draft: ["published"],
  published: ["archived"],
  archived: [],
};

export function canTransition(from: NoteStatus, to: NoteStatus): boolean {
  return transitions[from].includes(to);
}
```

Aucune base, aucun `import "server-only"` : le composant client peut en importer le type
`NoteStatus`.

## 5. Service — `src/features/notes/notes.service.ts`

Règles : [services](../../.claude/rules/02-services/services.md),
[errors](../../.claude/rules/00-general/errors.md),
[patterns](../../.claude/rules/00-general/patterns.md),
[db](../../.claude/rules/03-data/db.md).

La règle d'accès vit dans CASL (s03), jamais dans le service. Forme attendue, à titre
d'illustration seulement :

```ts
// src/server/auth/ability.ts — lands with s03; shape only
// unverified: @casl/ability AbilityBuilder / createMongoAbility API
can("read", "Note", { status: "published" });
can("read", "Note", { authorId: actor.userId });
can(["update", "delete"], "Note", { authorId: actor.userId, status: "draft" });
if (actor.roles.includes("manager")) can(["read", "publish", "archive", "delete"], "Note"); // role names land with s01
```

Le service :

```ts
import "server-only"; // unverified: server-only (Next 16.5 docs call the package optional; not checked here)
import { z } from "zod";
import type { Database, Transaction } from "@/server/db/client";
import { withAgency } from "@/server/db/tenant";
import type { Actor } from "@/server/auth/actor"; // lands with s01
import { accessibleWhere, defineAbilityFor, subject } from "@/server/auth/ability"; // lands with s03
import { ConflictError, NotFoundError, ValidationError } from "@/server/errors"; // lands with the first story that needs it
import {
  createNoteInputSchema,
  noteIdInputSchema,
  updateNoteInputSchema,
  type CreateNoteInput,
  type NoteIdInput,
  type UpdateNoteInput,
} from "./notes.input";
import {
  deleteNoteById,
  insertNote,
  selectNote,
  selectNoteForUpdate,
  selectNotes,
  updateNoteById,
} from "./notes.repository";
import { canTransition } from "./notes.rules";
import { notes, type Note } from "./notes.schema";

type Ctx = { db: Database; actor: Actor };

function parse<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw new ValidationError(result.error); // carries the Zod field errors
  return result.data;
}

export async function listNotes(ctx: Ctx): Promise<Note[]> {
  const ability = defineAbilityFor(ctx.actor);
  return withAgency(ctx.db, ctx.actor.agencyId, (tx) =>
    selectNotes(tx, accessibleWhere(ability, "read", notes)), // CASL rules → SQL (rulesToAST + @ucast/sql), lands with s03
  );
}

export async function getNote(ctx: Ctx, input: NoteIdInput): Promise<Note> {
  const { id } = parse(noteIdInputSchema, input);
  const ability = defineAbilityFor(ctx.actor);
  return withAgency(ctx.db, ctx.actor.agencyId, async (tx) => {
    const note = await selectNote(tx, id);
    // Invisible answers exactly like missing.
    if (!note || ability.cannot("read", subject("Note", note))) throw new NotFoundError("note.not_found");
    return note;
  });
}

export async function createNote(ctx: Ctx, input: CreateNoteInput): Promise<Note> {
  const data = parse(createNoteInputSchema, input);
  const ability = defineAbilityFor(ctx.actor);
  if (ability.cannot("create", "Note")) throw new NotFoundError("note.not_found");
  return withAgency(ctx.db, ctx.actor.agencyId, (tx) =>
    insertNote(tx, { ...data, agencyId: ctx.actor.agencyId, authorId: ctx.actor.userId }),
  );
}

export async function updateNote(ctx: Ctx, input: UpdateNoteInput, now: Date): Promise<Note> {
  const { id, ...data } = parse(updateNoteInputSchema, input);
  return mutate(ctx, id, "update", (tx) => updateNoteById(tx, id, { ...data, updatedAt: now }));
}

export async function publishNote(ctx: Ctx, input: NoteIdInput, now: Date): Promise<Note> {
  const { id } = parse(noteIdInputSchema, input);
  return mutate(ctx, id, "publish", (tx, note) => {
    if (!canTransition(note.status, "published")) throw new ConflictError("note.invalid_transition");
    return updateNoteById(tx, id, { status: "published", publishedAt: now, updatedAt: now });
  });
}

export async function deleteNote(ctx: Ctx, input: NoteIdInput): Promise<void> {
  const { id } = parse(noteIdInputSchema, input);
  await mutate(ctx, id, "delete", async (tx, note) => {
    await deleteNoteById(tx, id);
    return note;
  });
}

/** Loads the note in the agency's transaction, checks the CASL action, then runs the write on the same tx. */
async function mutate(
  ctx: Ctx,
  id: string,
  action: "update" | "publish" | "delete",
  write: (tx: Transaction, note: Note) => Promise<Note>,
): Promise<Note> {
  const ability = defineAbilityFor(ctx.actor);
  return withAgency(ctx.db, ctx.actor.agencyId, async (tx) => {
    const note = await selectNoteForUpdate(tx, id);
    if (!note || ability.cannot(action, subject("Note", note))) throw new NotFoundError("note.not_found");
    return write(tx, note);
  });
}
```

`Database` et `Transaction` viennent de `src/server/db/client.ts`. À retenir : signature
`(ctx, input)` + `now` quand une valeur dépend du temps ; Zod → CASL → `withAgency` → repository
sur le `tx` ; aucune requête Drizzle dans le service (ADR 020) ; le service lève des **codes**
(`note.not_found`, `note.invalid_transition`), jamais une phrase ; aucun `ctx.actor` de
confiance venu du client (l'action le re-résout). Un handler de job appellerait le même service
avec `{ db: workerDatabase(), actor }`.

## 6. Action — `src/features/notes/notes.actions.ts`

Règles : [forms](../../.claude/rules/01-presentation/forms.md),
[auth](../../.claude/rules/02-services/auth.md),
[errors](../../.claude/rules/00-general/errors.md),
[naming](../../.claude/rules/00-general/naming.md).

```ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseWithZod } from "@conform-to/zod/v4"; // ADR needed (Conform)
import { appDatabase } from "@/server/runtime";
import { requireActor } from "@/server/auth/actor"; // lands with s01
import { toActionResult, type ActionResult } from "@/server/errors"; // lands with the first story that needs it
import { createNoteInputSchema } from "./notes.input";
import { createNote, publishNote } from "./notes.service";

export async function createNoteAction(
  _previous: ActionResult<never> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  const actor = await requireActor(); // never an id sent by the client
  const submission = parseWithZod(formData, { schema: createNoteInputSchema }); // unverified: Conform API
  if (submission.status !== "success") {
    return { ok: false, error: "Le formulaire contient des erreurs.", fieldErrors: submission.error ?? {} }; // unverified: submission.error shape
  }
  let id: string;
  try {
    ({ id } = await createNote({ db: appDatabase(), actor }, submission.value));
  } catch (error) {
    return toActionResult(error); // code → French sentence; unknown error rethrown to error.tsx
  }
  revalidatePath("/notes");
  redirect(`/notes/${id}`); // outside try: redirect throws NEXT_REDIRECT
}

export async function publishNoteAction(noteId: string): Promise<ActionResult<null>> {
  const actor = await requireActor(); // lands with s01
  try {
    await publishNote({ db: appDatabase(), actor }, { id: noteId }, new Date());
  } catch (error) {
    return toActionResult(error);
  }
  revalidatePath(`/notes/${noteId}`);
  return { ok: true, data: null };
}
```

`updateNoteAction` et `deleteNoteAction` ont la même forme. L'action n'importe ni
`@/server/db`, ni `drizzle-orm`, ni un repository (ESLint `no-restricted-imports`) et n'ouvre
jamais `withAgency`. `new Date()` se lit ici, à l'entrée ; le service reçoit `now`.

## 7. Pages — `src/app/(app)/notes/`

Règles : [routes](../../.claude/rules/01-presentation/routes.md),
[components](../../.claude/rules/01-presentation/components.md),
[errors](../../.claude/rules/00-general/errors.md).

`page.tsx` (`/notes`) :

```tsx
import { Suspense } from "react";
import { NoteList } from "@/features/notes/components/note-list";
import { listNotes } from "@/features/notes/notes.service";
import { requireActor } from "@/server/auth/actor"; // lands with s01
import { appDatabase } from "@/server/runtime";

export default function NotesPage() {
  return (
    <main>
      <h1>Notes</h1>
      <Suspense fallback={<p>Chargement…</p>}>
        <Notes />
      </Suspense>
    </main>
  );
}

async function Notes() {
  const actor = await requireActor();
  return <NoteList notes={await listNotes({ db: appDatabase(), actor })} />;
}
```

`[noteId]/page.tsx` (`/notes/[noteId]`, même URL pour tous les rôles) :

```tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { NoteDetail } from "@/features/notes/components/note-detail";
import { getNote } from "@/features/notes/notes.service";
import { requireActor } from "@/server/auth/actor"; // lands with s01
import { NotFoundError } from "@/server/errors"; // lands with the first story that needs it
import { appDatabase } from "@/server/runtime";

// Not async: params is runtime data, awaited below the Suspense boundary (cacheComponents).
export default function NotePage({ params }: PageProps<"/notes/[noteId]">) {
  return (
    <Suspense fallback={<p>Chargement…</p>}>
      <Note params={params} />
    </Suspense>
  );
}

async function Note({ params }: { params: PageProps<"/notes/[noteId]">["params"] }) {
  const { noteId } = await params;
  const actor = await requireActor();
  const note = await getNote({ db: appDatabase(), actor }, { id: noteId }).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });
  return <NoteDetail note={note} />;
}
```

Jamais `"use cache"` ici : les données dépendent de l'acteur et du cabinet. `new/page.tsx` rend
seulement `<NoteForm />`. Pas de `fetch` client ni de route API pour ces données.

## 8. Composants — `src/features/notes/components/`

Règles : [components](../../.claude/rules/01-presentation/components.md),
[i18n-format](../../.claude/rules/00-general/i18n-format.md),
[forms](../../.claude/rules/01-presentation/forms.md).

`note-status.ts` — le seul endroit où un statut devient du français :

```ts
import type { NoteStatus } from "../notes.rules";

export const noteStatusLabel: Record<NoteStatus, string> = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
};
```

`note-list.tsx` — composant serveur, sans `"use client"` :

```tsx
import Link from "next/link";
import { formatDateTime } from "@/lib/format"; // lands with the first story that needs it
import type { Note } from "../notes.schema";
import { noteStatusLabel } from "./note-status";

export function NoteList({ notes }: { notes: Pick<Note, "id" | "title" | "status" | "updatedAt">[] }) {
  if (notes.length === 0) return <p>Aucune note pour le moment.</p>;
  return (
    <ul>
      {notes.map((note) => (
        <li key={note.id}>
          <Link href={`/notes/${note.id}`}>{note.title}</Link> · {noteStatusLabel[note.status]} ·{" "}
          {formatDateTime(note.updatedAt)}
        </li>
      ))}
    </ul>
  );
}
```

`note-form.tsx` — la feuille interactive, seule à porter `"use client"` :

```tsx
"use client";

import { useActionState } from "react";
import { useForm } from "@conform-to/react"; // ADR needed (Conform)
import { parseWithZod } from "@conform-to/zod/v4"; // ADR needed (Conform)
import { Button } from "@/components/ui/button";
import { createNoteAction } from "../notes.actions";
import { createNoteInputSchema } from "../notes.input";

export function NoteForm() {
  const [result, action, pending] = useActionState(createNoteAction, null);
  // unverified: Conform useForm options and returned field metadata
  const [form, fields] = useForm({
    onValidate: ({ formData }) => parseWithZod(formData, { schema: createNoteInputSchema }),
    shouldValidate: "onBlur",
  });
  const serverErrors = result?.ok === false ? result.fieldErrors : undefined;

  return (
    <form id={form.id} onSubmit={form.onSubmit} action={action} noValidate>
      <label htmlFor={fields.title.id}>Titre</label>
      <input id={fields.title.id} name={fields.title.name} />
      <p>{fields.title.errors ?? serverErrors?.title}</p>
      <label htmlFor={fields.body.id}>Contenu</label>
      <textarea id={fields.body.id} name={fields.body.name} />
      <p>{fields.body.errors ?? serverErrors?.body}</p>
      {result?.ok === false && <p role="alert">{result.error}</p>}
      <Button type="submit" disabled={pending}>
        Enregistrer
      </Button>
    </form>
  );
}
```

Le composant client n'importe que l'action, le schéma d'entrée et des types ; rien de
`@/server/*`. `<input>`/`<textarea>` bruts ici : les composants shadcn `input`, `textarea`,
`label` ne sont pas installés (`pnpm dlx shadcn@latest add input textarea label`, à la story
qui en a besoin). Point ouvert pour l'ADR Conform : `lastResult` de Conform attend son propre
format de réponse, alors que l'action rend un `ActionResult` — l'ADR tranche comment les erreurs
serveur rejoignent les champs (ici, affichées à côté, sans Conform).

## 9. Tests

Règles : [tests](../../.claude/rules/04-tests/tests.md),
[rules](../../.claude/rules/04-tests/rules.md),
[services](../../.claude/rules/04-tests/services.md),
[data](../../.claude/rules/04-tests/data.md),
[e2e](../../.claude/rules/04-tests/e2e.md). Un test par critère d'acceptation, nommé
`AC<n> — …`, à la couche où vit la règle ; focalisé : `pnpm vitest run {files}`.

`notes.rules.test.ts` — pur :

```ts
import { describe, expect, it } from "vitest";
import { canTransition } from "./notes.rules";

describe("note status transitions", () => {
  it("AC3 — a draft can be published, an archived note cannot", () => {
    expect(canTransition("draft", "published")).toBe(true);
    expect(canTransition("archived", "published")).toBe(false);
  });
});
```

`notes.service.test.ts` — sans base : repository mocké, `withAgency` mocké, `now` injecté. Il
vérifie ce que le service demande au repository, et qu'un refus n'écrit rien :

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/server/db/client";
import { testActor } from "@/server/auth/test-actor"; // lands with s01
import { NotFoundError } from "@/server/errors"; // lands with the first story that needs it
import { selectNoteForUpdate, updateNoteById } from "./notes.repository";
import type { Note } from "./notes.schema";
import { publishNote, updateNote } from "./notes.service";

vi.mock("./notes.repository");
vi.mock("@/server/db/tenant", () => ({ withAgency: (_db: unknown, _agencyId: string, work: (tx: object) => unknown) => work({}) }));

const now = new Date("2026-12-14T09:00:00Z");
const db = {} as Database; // never queried: the repository is mocked
const author = testActor({ roles: ["resident"] }); // role names land with s01
const draft = { id: "n1", authorId: author.userId, status: "draft" } as Note;

describe("notes service", () => {
  beforeEach(() => vi.clearAllMocks()); // no clearMocks in vitest.config.ts

  it("AC4 — publishing stamps the note with the injected time", async () => {
    const manager = testActor({ agencyId: author.agencyId, roles: ["manager"] });
    vi.mocked(selectNoteForUpdate).mockResolvedValue(draft);

    await publishNote({ db, actor: manager }, { id: draft.id }, now);
    expect(updateNoteById).toHaveBeenCalledWith(expect.anything(), draft.id, {
      status: "published",
      publishedAt: now,
      updatedAt: now,
    });
  });

  it("AC5 — someone else's draft answers as missing and nothing is written", async () => {
    const neighbour = testActor({ agencyId: author.agencyId, roles: ["resident"] });
    vi.mocked(selectNoteForUpdate).mockResolvedValue(draft);

    await expect(
      updateNote({ db, actor: neighbour }, { id: draft.id, title: "T", body: "B" }, now),
    ).rejects.toThrow(NotFoundError);
    expect(updateNoteById).not.toHaveBeenCalled();
  });
});
```

Le mock rend une note, il ne décide jamais : la décision reste celle du service et de la
politique réelle. La transition interdite (`ConflictError`) n'est pas retestée ici : elle vit
dans `notes.rules.ts` et y est testée une fois ; la matrice des rôles appartient au test de
politique (`access-policy.test.ts`, s03).

`notes.repository.test.ts` — Postgres local réel, rôle `coprosignal_app`, justifié par le SQL :
la clause de cabinet (RLS) de la requête de liste. Appel direct du repository dans `withAgency` :

```ts
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { withAgency } from "@/server/db/tenant";
import { appDatabase } from "@/server/runtime"; // unverified: how vitest loads .env.local (no setup file yet)
import { insertNote, selectNotes } from "./notes.repository";

const db = appDatabase();

describe("notes repository", () => {
  it("AC1 — a note of one agency is never listed in another", async () => {
    const agencyA = randomUUID();
    const agencyB = randomUUID();
    const note = await withAgency(db, agencyA, (tx) =>
      insertNote(tx, { agencyId: agencyA, authorId: randomUUID(), title: "T", body: "B" }), // author FK lands with s01: then a seeded user
    );

    expect((await withAgency(db, agencyA, (tx) => selectNotes(tx, undefined))).map((n) => n.id)).toContain(note.id);
    expect(await withAgency(db, agencyB, (tx) => selectNotes(tx, undefined))).toEqual([]);
  });
});
```

Un `agencyId` aléatoire par test : pas de nettoyage, pas de collision entre tests. Le test
appelle le repository, jamais une requête SQL écrite à la main. Sans filtre de visibilité
(`undefined`), seule la RLS peut cacher la ligne : c'est elle que le test exerce.

`e2e/<story-id>.spec.ts` — un seul scénario, un effet observé (URL atteinte, ligne relue après
rechargement), compte issu du seed, sélection par rôle accessible :

```ts
import { expect, test } from "@playwright/test";

test("AC2 — a resident creates a note and finds it again after reload", async ({ page }) => {
  await signInAs(page, "resident"); // lands with s01 (seed account + helper)
  await page.goto("/notes/new");
  await page.getByLabel("Titre").fill("Fuite parking");
  await page.getByLabel("Contenu").fill("Niveau -1");
  await page.getByRole("button", { name: "Enregistrer" }).click();

  await expect(page).toHaveURL(/\/notes\/[0-9a-f-]{36}$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Fuite parking" })).toBeVisible();
});
```

Pas de test de composant : `NoteList` et `NoteForm` ne portent aucune logique testée nulle part
ailleurs ; l'écran est couvert par l'end-to-end et le `UI check`. Pas de test d'action non plus :
elle ne traduit rien que `toActionResult()` ne teste déjà. Le libellé `Titre` dans le sélecteur
est le nom accessible du champ ; un `data-testid` le remplace si ce texte doit bouger.

## 10. Checklist d'une story CRUD

- [ ] Table dans `<feature>.schema.ts` : `agency_id uuid not null`, `.enableRLS()`, `agencyIsolationPolicy("<table>")`
- [ ] Migration générée (`pnpm db:generate`) + migration personnalisée `FORCE ROW LEVEL SECURITY`
- [ ] Schéma réexporté dans `src/server/db/schema.ts`
- [ ] Schémas d'entrée `<x>InputSchema` dans `<feature>.input.ts`, sans texte français
- [ ] Transitions et délais dans `<feature>.rules.ts`, pur, testé seul
- [ ] Repository `<feature>.repository.ts` : toutes les requêtes, sur le `tx` reçu, sans transaction ni règle métier (ADR 020)
- [ ] Service `(ctx: { db, actor }, input)` (+ `now`) : Zod → CASL → `withAgency` → repository, codes d'erreur
- [ ] Règle « qui le voit » dans CASL seulement ; refus = `NotFoundError`
- [ ] Server Action `<verbe><Nom>Action` : `requireActor()`, `appDatabase()`, `ActionResult`, `revalidatePath` / `redirect` hors `try`
- [ ] Page fine sous `src/app/(app)/`, lecture sous `<Suspense>`, `notFound()`, jamais `"use cache"` sur des données du cabinet
- [ ] Composants : `"use client"` sur la feuille seulement, statuts et dates via `noteStatusLabel` / `src/lib/format.ts`
- [ ] Tests : `AC<n> — …`, règles pures, service repository mocké, repository sur Postgres réel avec deux cabinets, un seul end-to-end
- [ ] Nouvelle variable → schéma de `serverEnv()` + `.env.example` ; nouvelle dépendance → ADR

## Pour aller plus loin

Règles hors d'un CRUD simple, à lire quand la story les touche :

- [ui-shadcn](../../.claude/rules/01-presentation/ui-shadcn.md) — ajouter ou adapter un composant shadcn/ui.
- [jobs](../../.claude/rules/02-services/jobs.md) — envoyer un job dans la transaction, handler → service avec `workerDatabase()`.
- [storage](../../.claude/rules/03-data/storage.md) — une pièce jointe passe par `FileStorage`.
- [integrations](../../.claude/rules/02-services/integrations.md) — email, API externe : interface, fabrique, faux.
- [logging](../../.claude/rules/00-general/logging.md) — `src/server/logger.ts`, ids seulement (lands with the first story that needs it).
- [lib](../../.claude/rules/00-general/lib.md) — helpers purs et isomorphes dans `src/lib/`.
