import { PgBoss, type ConstructorOptions } from "pg-boss";

/**
 * A pg-boss instance for a runtime role. The schema is installed by `pnpm db:migrate`
 * with the owner role; runtime instances only check it (`migrate: false`).
 */
export function createJobQueue(
  connectionString: string,
  options: Pick<ConstructorOptions, "supervise" | "schedule"> = {},
): PgBoss {
  return new PgBoss({ connectionString, migrate: false, ...options });
}
