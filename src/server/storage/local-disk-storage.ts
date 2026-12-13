import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage } from "./file-storage";

const SAFE_KEY = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

/** FileStorage on a local directory, outside `public/`. */
export class LocalDiskStorage implements FileStorage {
  constructor(private readonly rootDir: string) {}

  async put(key: string, content: Uint8Array): Promise<void> {
    const file = this.resolve(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }

  async get(key: string): Promise<Uint8Array | null> {
    try {
      return await readFile(this.resolve(key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolve(key), { force: true });
  }

  private resolve(key: string): string {
    const root = path.resolve(this.rootDir);
    const file = path.resolve(root, key);
    if (!SAFE_KEY.test(key) || key.includes("..") || !file.startsWith(root + path.sep)) {
      throw new Error(`Invalid storage key: ${key}`);
    }
    return file;
  }
}
