/**
 * Private file storage. No file is ever reachable by a public URL: a file is served only by an
 * app route, after the authorization check, reached through a signed link (signed-link.ts).
 */
export interface FileStorage {
  put(key: string, content: Uint8Array): Promise<void>;
  /** `null` when no file has this key. */
  get(key: string): Promise<Uint8Array | null>;
  /** Deleting a missing key is not an error. */
  delete(key: string): Promise<void>;
}
