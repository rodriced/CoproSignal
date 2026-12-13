import { createJobQueue } from "@/server/jobs/boss";
import { registerHandlers } from "@/server/jobs/handlers";
import { serverEnv } from "@/server/env";

async function main() {
  const boss = createJobQueue(serverEnv().WORKER_DATABASE_URL);
  boss.on("error", (error) => console.error("[worker]", error));
  await boss.start();
  await registerHandlers(boss);
  // Schedules (boss.schedule) are registered here by the stories that need them.
  console.log("[worker] started");

  const shutdown = async (signal: string) => {
    console.log(`[worker] ${signal}, stopping`);
    await boss.stop({ graceful: true });
    process.exit(0);
  };
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
