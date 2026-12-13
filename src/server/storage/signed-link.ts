import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Temporary link to a private file: `<key>` plus an expiry, signed with HMAC-SHA256.
 * A valid signature only proves the link was issued by the app and has not expired;
 * the route serving the file still checks that the current user may see it.
 */
export function signFileLink(key: string, expiresAt: Date, secret: string): string {
  const expires = Math.floor(expiresAt.getTime() / 1000);
  const params = new URLSearchParams({ key, expires: String(expires), sig: sign(key, expires, secret) });
  return params.toString();
}

/** Returns the file key when the link is authentic and not expired, otherwise `null`. */
export function verifyFileLink(query: string, now: Date, secret: string): string | null {
  const params = new URLSearchParams(query);
  const key = params.get("key");
  const expires = Number(params.get("expires"));
  const sig = params.get("sig");
  if (!key || !sig || !Number.isInteger(expires)) return null;
  if (Math.floor(now.getTime() / 1000) >= expires) return null;

  const expected = Buffer.from(sign(key, expires, secret));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  return key;
}

function sign(key: string, expires: number, secret: string): string {
  return createHmac("sha256", secret).update(`${key}\n${expires}`).digest("base64url");
}
