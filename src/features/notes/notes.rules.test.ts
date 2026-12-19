import { describe, expect, it } from "vitest";
import { canTransition } from "./notes.rules";

describe("note status transitions", () => {
  it("AC3 — draft → published → archived, and an archived note is never published again", () => {
    expect(canTransition("draft", "published")).toBe(true);
    expect(canTransition("published", "archived")).toBe(true);
    expect(canTransition("archived", "published")).toBe(false);
  });
});
