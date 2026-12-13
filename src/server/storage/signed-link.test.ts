import { describe, expect, it } from "vitest";
import { signFileLink, verifyFileLink } from "./signed-link";

const secret = "test-secret-at-least-32-characters-long";
const now = new Date("2026-12-10T10:00:00Z");
const inFiveMinutes = new Date("2026-12-10T10:05:00Z");

describe("signed file link", () => {
  it("gives back the key of a link that is authentic and not expired", () => {
    const link = signFileLink("incidents/42/photo.jpg", inFiveMinutes, secret);
    expect(verifyFileLink(link, now, secret)).toBe("incidents/42/photo.jpg");
  });

  it("refuses an expired link", () => {
    const link = signFileLink("incidents/42/photo.jpg", inFiveMinutes, secret);
    expect(verifyFileLink(link, new Date("2026-12-10T10:05:00Z"), secret)).toBeNull();
  });

  it("refuses a link whose key was changed", () => {
    const link = signFileLink("incidents/42/photo.jpg", inFiveMinutes, secret);
    const tampered = link.replace("42", "43");
    expect(verifyFileLink(tampered, now, secret)).toBeNull();
  });
});
