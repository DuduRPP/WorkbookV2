import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectAccessibleViewport(page: Page) {
  await page.evaluate(async () => { await document.fonts.ready; });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    ),
  ).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  for (const width of [390, 1440]) {
    test(`${theme} ${width}px Workbook screens and states`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        (selected) => localStorage.setItem("starlight-theme", selected),
        theme,
      );

      async function capture(screen: string) {
        await expectAccessibleViewport(page);
        await page.screenshot({
          path: testInfo.outputPath(`${screen}-${theme}-${width}.png`),
          fullPage: true,
        });
      }

      await page.goto("/WorkbookV2/");
      await expect(page.getByText("20 XP total")).toBeVisible();
      const chart = page.getByRole("img", { name: "Cumulative solves line chart" });
      await expect(chart.locator("svg").first()).toBeVisible();
      await expect(chart.getByText("Jul 13", { exact: true })).toBeVisible();
      await expect(chart.getByText("Jul 14", { exact: true })).toBeVisible();
      const globe = page.locator("img.streak-globe");
      await expect(globe).toHaveAttribute("alt", "");
      await expect(globe).toHaveJSProperty("naturalWidth", 256);
      const grid = page.locator(".xp-grid-pattern");
      await expect(grid).toHaveAttribute("aria-hidden", "true");
      await expect(grid).toHaveCSS("pointer-events", "none");
      await capture("dashboard");

      await page.goto("/WorkbookV2/problems/");
      await capture("catalog");
      if (width === 390) {
        await page.locator(".mobile-filters summary").click();
        await capture("catalog-filters-open");
      }
      await page.getByLabel("Search problems").fill("no matching problem");
      await expect(page.getByText("No problems match")).toBeVisible();
      await capture("catalog-no-match");

      await page.goto("/WorkbookV2/problems/leetcode/two-sum/");
      await expect(page.getByRole("tab").first()).toBeVisible();
      await capture("problem");
      await page.goto("/WorkbookV2/platforms/");
      await capture("platforms");
      await page.goto("/WorkbookV2/lists/");
      await capture("lists");

      await page.goto("http://127.0.0.1:4323/WorkbookV2/problems/");
      await expect(page.getByRole("heading", { name: "No problems yet" })).toBeVisible();
      await capture("catalog-empty");
    });
  }
}
