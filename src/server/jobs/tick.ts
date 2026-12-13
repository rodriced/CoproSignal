import { createHash, timingSafeEqual } from "node:crypto";
import { createJobQueue } from "./boss";
import { registerHandlers } from "./handlers";

/** True when the Authorization header carries exactly `Bearer <secret>`. */
export function isAuthorizedTick(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || !authorization) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`));
}

/**
 * One pass of the job queues where no permanent worker runs (Vercel, triggered by pg_cron):
 * maintenance, then every ready job, within `timeoutSeconds`.
 */
export async function runJobsTick(connectionString: string, timeoutSeconds: number) {
  const boss = createJobQueue(connectionString, { supervise: false, schedule: false });
  boss.on("error", (error) => console.error("[jobs:tick]", error));
  await boss.start();
  try {
    await boss.supervise(undefined, { reindex: false });
    await registerHandlers(boss);
    return await boss.drain({ timeoutSeconds });
  } finally {
    await boss.stop({ graceful: true });
  }
}
