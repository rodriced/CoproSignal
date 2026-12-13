import type { ServerEnv } from "../env";
import type { FileStorage } from "./file-storage";
import { LocalDiskStorage } from "./local-disk-storage";
import { S3Storage } from "./s3-storage";

export type { FileStorage } from "./file-storage";

/** The FileStorage of this environment, chosen by STORAGE_DRIVER. */
export function createFileStorage(env: ServerEnv): FileStorage {
  if (env.STORAGE_DRIVER === "disk") {
    if (!env.STORAGE_DIR) throw new Error("STORAGE_DIR is required with STORAGE_DRIVER=disk");
    return new LocalDiskStorage(env.STORAGE_DIR);
  }
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = env;
  if (!S3_ENDPOINT || !S3_REGION || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error("S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY are required with STORAGE_DRIVER=s3");
  }
  return new S3Storage({
    endpoint: S3_ENDPOINT,
    region: S3_REGION,
    bucket: S3_BUCKET,
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  });
}
