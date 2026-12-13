import type { PgBoss } from "pg-boss";

/**
 * Registers every job handler (`boss.work`). Shared by the permanent worker (src/worker.ts)
 * and by the jobs tick (tick.ts), so both run the same code. Handlers are added by the stories.
 */
export async function registerHandlers(boss: PgBoss): Promise<void> {
  void boss;
}
