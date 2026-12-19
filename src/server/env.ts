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
  // Reference CRUD /notes (ADR 021): `true` in .env.test only; unset, the routes answer 404.
  REFERENCE_CRUD_ENABLED: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.stringbool().default(false),
  ),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/** Validated server environment. Throws on the first access if a variable is missing or invalid. */
export function serverEnv(): ServerEnv {
  cached ??= serverEnvSchema.parse(process.env);
  return cached;
}

/**
 * Whether the reference CRUD /notes is served. Read alone, without the rest of the environment,
 * because the pages check it while `next build` prerenders them — the only moment a `notFound()`
 * still answers a real 404 under Cache Components.
 */
export function referenceCrudEnabled(): boolean {
  return serverEnvSchema.shape.REFERENCE_CRUD_ENABLED.parse(process.env.REFERENCE_CRUD_ENABLED);
}
