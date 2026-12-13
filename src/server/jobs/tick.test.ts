import { describe, expect, it } from "vitest";
import { isAuthorizedTick } from "./tick";

const secret = "tick-secret-at-least-32-characters-long";

describe("jobs tick authorization", () => {
  it("accepts exactly the configured bearer secret", () => {
    expect(isAuthorizedTick(`Bearer ${secret}`, secret)).toBe(true);
  });

  it("refuses a wrong secret, a missing header, or an environment without a secret", () => {
    expect(isAuthorizedTick(`Bearer ${secret}x`, secret)).toBe(false);
    expect(isAuthorizedTick(null, secret)).toBe(false);
    expect(isAuthorizedTick(`Bearer ${secret}`, undefined)).toBe(false);
  });
});
