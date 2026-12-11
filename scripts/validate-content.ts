import { loadWorkbook } from "../src/lib/content/index.ts";

try {
  const workbook = await loadWorkbook();
  console.log(`Validated ${workbook.problems.length} problems and ${workbook.lists.length} lists.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
