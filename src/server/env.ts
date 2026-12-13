import { z } from "zod";

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

const serverEnvSchema = z.object({
  APP_URL: z.url(),
  DATABASE_URL: postgresUrl,
  WORKER_DATABASE_URL: postgresUrl,
  STORAGE_DIR: z.string().min(1),
  SIGNED_LINK_SECRET: z.string().min(32),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/** Validated server environment. Throws on the first access if a variable is missing or invalid. */
export function serverEnv(): ServerEnv {
  cached ??= serverEnvSchema.parse(process.env);
  return cached;
}
