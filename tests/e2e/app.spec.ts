import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    indexedDB.deleteDatabase("pickleball-tracker");
  });
});

test("logs a new game from the mobile form", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Log" }).click();
  await page.getByLabel("Partner").fill("Taylor Chen");
  await page.getByLabel("Opponent 1").fill("Patel");
  await page.getByLabel("Opponent 2").fill("Gomez");
  await page.getByLabel("Your score").fill("11");
  await page.getByLabel("Opponents' score").fill("9");
  await page.getByRole("button", { name: /save game/i }).click();

  await expect(page.getByText("Taylor Chen")).toBeVisible();
});

test("shows fallback AI messaging when no OpenAI key is configured", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: /get insight/i }).click();

  await expect(
    page.getByText(/OPENAI_API_KEY is not configured yet/i),
  ).toBeVisible();
});
