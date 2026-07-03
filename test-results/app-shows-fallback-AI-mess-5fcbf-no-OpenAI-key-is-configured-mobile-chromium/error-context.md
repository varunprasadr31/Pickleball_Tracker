# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> shows fallback AI messaging when no OpenAI key is configured
- Location: tests/e2e/app.spec.ts:22:5

# Error details

```
Error: locator.click: Test ended.
Call log:
  - waiting for getByRole('button', { name: /get insight/i })

```

# Test source

```ts
  1  | import { expect, test } from "@playwright/test";
  2  | 
  3  | test.beforeEach(async ({ page }) => {
  4  |   await page.addInitScript(() => {
  5  |     indexedDB.deleteDatabase("pickleball-tracker");
  6  |   });
  7  | });
  8  | 
  9  | test("logs a new game from the mobile form", async ({ page }) => {
  10 |   await page.goto("/dashboard");
  11 |   await page.getByRole("link", { name: "Log" }).click();
  12 |   await page.getByLabel("Partner").fill("Taylor Chen");
  13 |   await page.getByLabel("Opponent 1").fill("Patel");
  14 |   await page.getByLabel("Opponent 2").fill("Gomez");
  15 |   await page.getByLabel("Your score").fill("11");
  16 |   await page.getByLabel("Opponents' score").fill("9");
  17 |   await page.getByRole("button", { name: /save game/i }).click();
  18 | 
  19 |   await expect(page.getByText("Taylor Chen")).toBeVisible();
  20 | });
  21 | 
  22 | test("shows fallback AI messaging when no OpenAI key is configured", async ({ page }) => {
  23 |   await page.goto("/dashboard");
> 24 |   await page.getByRole("button", { name: /get insight/i }).click();
     |                                                            ^ Error: locator.click: Test ended.
  25 | 
  26 |   await expect(
  27 |     page.getByText(/OPENAI_API_KEY is not configured yet/i),
  28 |   ).toBeVisible();
  29 | });
  30 | 
```