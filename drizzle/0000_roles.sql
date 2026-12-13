-- Runtime roles: neither owns a table nor bypasses RLS. Their password is set per environment
-- by `pnpm db:migrate`, from DATABASE_URL and WORKER_DATABASE_URL — never written here.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'coprosignal_app') THEN
    CREATE ROLE coprosignal_app LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'coprosignal_worker') THEN
    CREATE ROLE coprosignal_worker LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
  END IF;
END
$$;
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO coprosignal_app, coprosignal_worker;
--> statement-breakpoint
-- Tables and sequences created later by the migration owner are usable by both runtime roles.
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO coprosignal_app, coprosignal_worker;
--> statement-breakpoint
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO coprosignal_app, coprosignal_worker;
