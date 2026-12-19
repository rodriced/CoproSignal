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
