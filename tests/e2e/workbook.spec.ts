import { test, expect } from "@playwright/test";

test("catalog combines filters and restores results", async ({ page }) => {
  await page.goto("/WorkbookV2/problems/");
  await expect(page.getByText("2 of 2 problems")).toBeVisible();
  await page.getByLabel("Search problems").fill("two");
  await page
    .getByRole("combobox", { name: "Platform" })
    .selectOption("leetcode");
  await expect(page.getByText("1 of 2 problems")).toBeVisible();
  await page.getByRole("combobox", { name: "Topic" }).selectOption("math");
  await expect(page.getByText("No problems match")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("2 of 2 problems")).toBeVisible();
});

test("desktop catalog filters share the search row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/WorkbookV2/problems/");
  const search = await page.getByLabel("Search problems").boundingBox();
  if (!search) throw new Error("Catalog search is not visible");
  for (const control of [
    page.getByRole("combobox", { name: "Platform" }),
    page.getByRole("combobox", { name: "Difficulty" }),
    page.getByRole("combobox", { name: "Topic" }),
    page.getByRole("button", { name: "Clear", exact: true }),
  ]) {
    const box = await control.boundingBox();
    if (!box) throw new Error("A catalog filter is not visible");
    expect(Math.abs(search.y - box.y)).toBeLessThan(4);
  }
  const count = await page.getByText("2 of 2 problems").boundingBox();
  expect(count?.y).toBeLessThan(search.y);
});

test("mobile catalog filters expand and collapse while preserving selections", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/WorkbookV2/problems/");
  const filters = page.locator(".mobile-filters");
  await expect(filters.locator("select").first()).toBeHidden();
  const summary = filters.getByText("Filters", { exact: true });
  await summary.focus();
  await page.keyboard.press("Enter");
  await filters
    .getByRole("combobox", { name: "Platform" })
    .selectOption("leetcode");
  await expect(page.getByText("1 of 2 problems")).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(filters.locator("select").first()).toBeHidden();
  await expect(page.getByText("1 of 2 problems")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(filters.getByRole("combobox", { name: "Platform" })).toHaveValue(
    "leetcode",
  );
});

test("problem tabs support keyboard navigation and list backlinks", async ({
  page,
}) => {
  await page.goto("/WorkbookV2/problems/leetcode/two-sum/");
  await expect(page.getByRole("link", { name: "Practice Set" })).toBeVisible();
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(3);
  await tabs.first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.last()).toBeFocused();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(tabs.first()).toBeFocused();
  await expect(page.locator('[role="tabpanel"]:visible')).toHaveCount(1);
});

test("rated problems show their rating with a readable separator", async ({
  page,
}) => {
  await page.goto("/WorkbookV2/problems/codeforces/watermelon/");
  const main = page.getByRole("main");
  await expect(main.getByText(/Rating 800/)).toBeVisible();
  await expect(main.getByText(/\? Rating 800/)).toHaveCount(0);
});

test("mobile dashboard menu provides navigation and theme selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/WorkbookV2/");
  await page.getByText("Menu", { exact: true }).click();
  const menu = page.getByRole("navigation", { name: "Mobile workbook" });
  await expect(menu.getByRole("link", { name: "Problems" })).toBeVisible();
  const theme = menu.getByRole("combobox", { name: "Select theme" });
  await expect(theme).toBeVisible();
  await theme.selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("mobile content sidebar provides navigation and theme selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/WorkbookV2/problems/");
  await page.locator(".sl-menu-button").click();
  const sidebar = page.locator("#starlight__sidebar");
  await expect(sidebar.getByRole("link", { name: "Platforms" })).toBeVisible();
  const theme = sidebar.getByRole("combobox", { name: "Select theme" });
  await expect(theme).toBeVisible();
  await theme.selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("copy control copies the selected solution", async ({ browser }) => {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  await page.goto(
    "http://127.0.0.1:4322/WorkbookV2/problems/leetcode/two-sum/",
  );
  await expect(page.getByRole("tab").first()).toBeVisible();
  await page
    .locator('[role="tabpanel"]:visible')
    .getByRole("button", { name: /copy/i })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "def two_sum",
  );
  await context.close();
});

test("list order and dashboard data", async ({ page }) => {
  await page.goto("/WorkbookV2/lists/practice/");
  const cards = page.locator("main .card");
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText("Two Sum");
  await page.goto("/WorkbookV2/");
  await expect(page.getByRole("heading", { name: "Training log" })).toBeVisible();
  await expect(page.getByText("20 XP total")).toBeVisible();
  const progress = page.getByRole("progressbar", { name: "Level 1 progress" });
  await expect(progress).toHaveAttribute("value", "20");
  await expect(progress).toHaveAttribute("max", "100");
  await expect(page.getByRole("link", { name: "Browse problems" })).toBeVisible();
  await expect(
    page.getByRole("banner").getByRole("navigation", { name: "Workbook" }),
  ).toBeVisible();
  await expect(page.locator(".recent-row")).toHaveCount(2);
  await expect(
    page.getByText("Solves over time data").locator("../.."),
  ).toHaveClass(/card/);
  await page.getByText("Solves over time data").click();
  await expect(
    page.getByText("Solves over time data").locator(".."),
  ).toContainText("2");
  await page.getByText("Solves by platform data").click();
  await expect(
    page.getByText("Solves by platform data").locator(".."),
  ).toContainText("leetcode");
});

test("solution panels remain readable without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(
    "http://127.0.0.1:4322/WorkbookV2/problems/leetcode/two-sum/",
  );
  await expect(page.locator('[id^="solution-panel-"]')).toHaveCount(3);
  for (const panel of await page.locator('[id^="solution-panel-"]').all())
    await expect(panel).toBeVisible();
  await context.close();
});

test("dashboard chart data remains available without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4322/WorkbookV2/");
  await expect(page.locator("img.streak-globe")).toHaveJSProperty("naturalWidth", 256);
  await page.getByText("Solves over time data").click();
  await expect(
    page.getByText("Solves over time data").locator(".."),
  ).toContainText("2");
  await page.getByText("Solves by platform data").click();
  await expect(
    page.getByText("Solves by platform data").locator(".."),
  ).toContainText("leetcode");
  await context.close();
});

test("search indexes explanations but excludes solution code", async ({
  page,
}) => {
  await page.goto("/WorkbookV2/");
  const counts = await page.evaluate(async () => {
    // Pagefind is generated during the build.
    const pagefindPath = "/WorkbookV2/pagefind/pagefind.js";
    const pagefind = await import(/* @vite-ignore */ pagefindPath);
    const title = await pagefind.search("Two Sum");
    const explanation = await pagefind.search("complement");
    const code = await pagefind.search("enumerate");
    return [
      title.results.length,
      explanation.results.length,
      code.results.length,
    ];
  });
  expect(counts[0]).toBeGreaterThan(0);
  expect(counts[1]).toBeGreaterThan(0);
  expect(counts[2]).toBe(0);
});

test("empty production content renders guidance and initial progress", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4323/WorkbookV2/");
  await expect(page.getByText("0 XP total")).toBeVisible();
  await expect(page.getByText("Your first solve starts here.")).toBeVisible();
  await page.goto("http://127.0.0.1:4323/WorkbookV2/problems/");
  await expect(
    page.getByRole("heading", { name: "No problems yet" }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:4323/WorkbookV2/lists/");
  await expect(
    page.getByRole("heading", { name: "No lists yet" }),
  ).toBeVisible();
});
