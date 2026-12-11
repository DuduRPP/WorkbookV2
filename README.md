<p align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="">
</p>
<h1 align="center">Workbook V2</h1>
<p align="center">A Git-authored training log for solved coding problems.</p>

[![WorkbookV2 CI](https://github.com/DuduRPP/WorkbookV2/actions/workflows/ci.yml/badge.svg)](https://github.com/DuduRPP/WorkbookV2/actions/workflows/ci.yml)

![Night Shift training log with fixture progress data in dark mode](docs/screenshots/dashboard-dark.png)

[Mobile catalog](docs/screenshots/catalog-mobile.png) · [Light and dark screenshots](docs/screenshots/review) · [Paper design system](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79/Pa3)

Astro and Starlight build the site from Git-authored content. React handles catalog filters, solution tabs, and interactive charts.

- Browse problems by platform, difficulty and topic, and read solutions with keyboard-accessible tabs.
- Organize solved problems into ordered lists and follow backlinks from each problem.
- Review XP, streaks, cumulative solves and platform totals in the training log. Chart data tables work without JavaScript.
- Content is authored manually. There are no accounts, imports, unsolved tracking or code execution.

## Get started

Use Node.js 26 and npm from the repository root.

```sh
npm ci
npm run dev
```

The site is hosted under `/WorkbookV2/`. Run `npm run build` and `npm run preview` for a production preview.

## Add content

Start with the [authoring overview](src/content/docs/authoring/overview.mdx), then use the guides for [problems and solutions](src/content/docs/authoring/problems.mdx), [registries](src/content/docs/authoring/registries.mdx), and [lists](src/content/docs/authoring/lists.mdx). `problems/_template/` is ignored by the content loader and can be copied for a new problem. Keep the original solve date when adding solutions.

## Verify

```sh
npm run lint
npm run check
npm test
npm run validate
npm run build
npm run build:fixture
npx playwright install chromium
npm run test:e2e
```

The fixture build uses `tests/fixtures/populated-workbook/` and writes `dist-fixture/` independently of production `dist/`. The browser suite uses the fixture build. Set `WORKBOOK_CONTENT_ROOT` to another complete content root to validate or build it. See [checks and fixtures](src/content/docs/authoring/checks.mdx).

GitHub Actions verifies changes and publishes GitHub Pages on pushes to `main` or manual dispatch. Set the repository Pages source to GitHub Actions. See [architecture](docs/architecture.md), [testing](docs/testing.md), and [design guide](docs/design-system.md) for project context.
