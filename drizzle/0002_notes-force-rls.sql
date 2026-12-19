-- Row-level security binds the table owner too (only a superuser or BYPASSRLS role escapes it).
ALTER TABLE "notes" FORCE ROW LEVEL SECURITY;
