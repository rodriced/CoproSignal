import { expect, test } from "@playwright/test";

test("the app answers and serves its PWA manifest", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "CoproSignal" })).toBeVisible();

  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  expect((await manifest.json()).name).toBe("CoproSignal");
});
