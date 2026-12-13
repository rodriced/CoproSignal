import { serverEnv } from "@/server/env";
import { isAuthorizedTick, runJobsTick } from "@/server/jobs/tick";

export const maxDuration = 60;

/** Called every minute by pg_cron on the demo (docs/deployment.md); never public. */
export async function POST(request: Request): Promise<Response> {
  const env = serverEnv();
  if (!isAuthorizedTick(request.headers.get("authorization"), env.JOBS_TICK_SECRET)) {
    return new Response(null, { status: 404 });
  }
  const result = await runJobsTick(env.WORKER_DATABASE_URL, 45);
  return Response.json(result);
}
