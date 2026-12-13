import { z } from "zod";

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

/** An optional variable: unset or empty (as copied from .env.example) both mean absent. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const serverEnvSchema = z.object({
  APP_URL: z.url(),
  DATABASE_URL: postgresUrl,
  WORKER_DATABASE_URL: postgresUrl,
  SIGNED_LINK_SECRET: z.string().min(32),
  // Private file storage: a local directory, or an S3-compatible bucket (Supabase Storage on the demo).
  STORAGE_DRIVER: z.enum(["disk", "s3"]).default("disk"),
  STORAGE_DIR: optional(z.string().min(1)),
  S3_ENDPOINT: optional(z.url()),
  S3_REGION: optional(z.string().min(1)),
  S3_BUCKET: optional(z.string().min(1)),
  S3_ACCESS_KEY_ID: optional(z.string().min(1)),
  S3_SECRET_ACCESS_KEY: optional(z.string().min(1)),
  // Bearer secret of POST /api/jobs/tick, where no permanent worker runs (Vercel).
  JOBS_TICK_SECRET: optional(z.string().min(32)),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/** Validated server environment. Throws on the first access if a variable is missing or invalid. */
export function serverEnv(): ServerEnv {
  cached ??= serverEnvSchema.parse(process.env);
  return cached;
}
