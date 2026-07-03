# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> logs a new game from the mobile form
- Location: tests/e2e/app.spec.ts:9:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByLabel('Partner')

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - paragraph [ref=e6]: Performance Tracker
        - heading "Pickleball Tracker" [level=1] [ref=e7]
        - paragraph [ref=e8]: Signed in
      - button "Sign out" [ref=e9]:
        - img [ref=e10]
        - text: Sign out
    - generic [ref=e14]:
      - img [ref=e16]
      - generic [ref=e20]:
        - paragraph [ref=e21]: Ready to sync your latest matches.
        - paragraph [ref=e22]: Your data will sync after the first successful connection.
    - main [ref=e23]:
      - paragraph [ref=e25]: Preparing your match form...
  - navigation [ref=e26]:
    - link "Home" [ref=e27] [cursor=pointer]:
      - /url: /dashboard
      - img [ref=e28]
      - generic [ref=e32]: Home
    - link "Log" [ref=e33] [cursor=pointer]:
      - /url: /log
      - img [ref=e34]
      - generic [ref=e36]: Log
    - link "History" [ref=e37] [cursor=pointer]:
      - /url: /history
      - img [ref=e38]
      - generic [ref=e41]: History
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
> 12 |   await page.getByLabel("Partner").fill("Taylor Chen");
     |                                    ^ Error: locator.fill: Test timeout of 30000ms exceeded.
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
  24 |   await page.getByRole("button", { name: /get insight/i }).click();
  25 | 
  26 |   await expect(
  27 |     page.getByText(/OPENAI_API_KEY is not configured yet/i),
  28 |   ).toBeVisible();
  29 | });
  30 | 
```