import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  preserveOutput: "always",
  use: { baseURL: "http://127.0.0.1:4322", browserName: "chromium" },
  webServer: [
    {
      command:
        "node node_modules/astro/bin/astro.mjs preview --outDir dist-fixture --host 127.0.0.1 --port 4322",
      url: "http://127.0.0.1:4322/WorkbookV2/",
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
    },
    {
      command: "node scripts/serve-production-test.ts",
      url: "http://127.0.0.1:4323/WorkbookV2/",
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
    },
  ],
});
