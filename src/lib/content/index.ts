import { parseList } from "./list.ts";
import { parseProblem } from "./problem.ts";
import { readContentRoot } from "./read.ts";
import { parseRegistries } from "./registries.ts";
import { buildWorkbook, type Workbook } from "./workbook.ts";

export { ContentError } from "./errors.ts";
export type { Workbook, Problem, ListBacklink } from "./workbook.ts";
export type { CuratedList } from "./list.ts";
export type { Solution } from "./solutions.ts";
export type { Registries } from "./registries.ts";

/** Reads, validates and assembles the content under `root`. Throws ContentError on invalid content. */
export async function loadWorkbook(root?: string): Promise<Workbook> {
  const raw = await readContentRoot(root);
  const registries = parseRegistries(raw.registries);
  return buildWorkbook({
    registries,
    problems: raw.problems.map((problem) => parseProblem(problem, registries)),
    lists: raw.lists.map((list) => parseList(list.fileName, list.text)),
  });
}
