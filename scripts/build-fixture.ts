import { spawn } from "node:child_process";
import { resolve } from "node:path";

const child = spawn(process.execPath, [resolve("node_modules/astro/bin/astro.mjs"), "build", "--outDir", resolve("dist-fixture")], {
  env: { ...process.env, WORKBOOK_CONTENT_ROOT: resolve("tests/fixtures/populated-workbook") },
  stdio: "inherit",
});
child.on("error", (error) => { console.error(error); process.exitCode = 1; });
child.on("exit", (code) => { process.exitCode = code ?? 1; });
