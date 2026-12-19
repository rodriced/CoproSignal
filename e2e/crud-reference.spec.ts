import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

// Acts as the seeded actor (src/server/auth/actor.ts stub until s01), on coprosignal_test.
test("AC2 — a note created through the form is found again after reload", async ({ page }) => {
  const title = `Fuite parking ${randomUUID().slice(0, 8)}`;

  await page.goto("/notes/new");
  await page.getByTestId("note-title-input").fill(title);
  await page.getByTestId("note-body-input").fill("Niveau -1, place 12");
  await page.getByTestId("note-submit").click();

  await expect(page).toHaveURL(/\/notes\/[0-9a-f-]{36}$/);
  const id = new URL(page.url()).pathname.split("/").pop();
  await page.reload();
  await expect(page.getByTestId("note-title")).toHaveText(title);

  await page.goto("/notes");
  await page.reload();
  await expect(page.getByTestId(`note-row-${id}`)).toContainText(title);
});
