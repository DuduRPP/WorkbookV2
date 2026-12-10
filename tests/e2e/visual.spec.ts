import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const theme of ["light", "dark"] as const) {
  for (const width of [390, 1440]) {
    test(`${theme} ${width}px dashboard and catalog`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        (selected) => localStorage.setItem("starlight-theme", selected),
        theme,
      );
      await page.goto("/WorkbookV2/");
      await expect(page.getByText("20 XP total")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      const dashboardResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      expect(
        dashboardResults.violations.filter((violation) =>
          ["serious", "critical"].includes(violation.impact ?? ""),
        ),
      ).toEqual([]);
      await page.screenshot({
        path: testInfo.outputPath(`dashboard-${theme}-${width}.png`),
        fullPage: true,
      });
      await page.goto("/WorkbookV2/problems/");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      expect(
        results.violations.filter((violation) =>
          ["serious", "critical"].includes(violation.impact ?? ""),
        ),
      ).toEqual([]);
      await page.screenshot({
        path: testInfo.outputPath(`catalog-${theme}-${width}.png`),
        fullPage: true,
      });
      if (width === 390) {
        await page.locator(".mobile-filters summary").click();
        await page.screenshot({
          path: testInfo.outputPath(
            `catalog-filters-open-${theme}-${width}.png`,
          ),
          fullPage: true,
        });
      }
      await page.getByLabel("Search problems").fill("no matching problem");
      await expect(page.getByText("No problems match")).toBeVisible();
      await page.screenshot({
        path: testInfo.outputPath(`catalog-no-match-${theme}-${width}.png`),
        fullPage: true,
      });
      for (const [route, name] of [
        ["/WorkbookV2/problems/leetcode/two-sum/", "problem"],
        ["/WorkbookV2/platforms/", "platforms"],
        ["/WorkbookV2/lists/", "lists"],
      ]) {
        await page.goto(route);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
        await page.screenshot({
          path: testInfo.outputPath(`${name}-${theme}-${width}.png`),
          fullPage: true,
        });
      }
    });
  }
}
