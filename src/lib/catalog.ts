import type { Workbook } from "./content/index.ts";

import { withBase } from "./paths.ts";

export interface CatalogRow {
  id: string;
  source: string;
  difficulty: string;
  topics: string[];
  search: string;
  title: string;
  sourceId: string;
  platform: string;
  solvedAt: string;
  solutions: number;
  href: string;
}
export interface Filters {
  query: string;
  source: string;
  difficulty: string;
  topic: string;
}

export function filterProblems<
  T extends Pick<CatalogRow, "source" | "difficulty" | "topics" | "search">,
>(rows: T[], filters: Filters): T[] {
  const query = filters.query.trim().toLocaleLowerCase();
  return rows.filter(
    (row) =>
      (!query || row.search.toLocaleLowerCase().includes(query)) &&
      (!filters.source || row.source === filters.source) &&
      (!filters.difficulty || row.difficulty === filters.difficulty) &&
      (!filters.topic || row.topics.includes(filters.topic)),
  );
}

export function catalogRows(workbook: Workbook): CatalogRow[] {
  return workbook.problems.map((problem) => {
    const platform =
      workbook.registries.platforms[problem.source]?.label ?? problem.source;
    const labels = problem.topics.map(
      (key) => workbook.registries.topics[key]?.label ?? key,
    );
    const search = [
      problem.title,
      problem.source,
      platform,
      problem.sourceId,
      problem.difficulty,
      problem.rating,
      problem.solvedAt,
      ...problem.topics,
      ...labels,
      ...problem.solutions.flatMap((solution) => [
        solution.language,
        solution.label,
      ]),
      ...problem.lists.flatMap((list) => [list.slug, list.title]),
    ].join(" ");
    return {
      id: problem.id,
      source: problem.source,
      difficulty: problem.difficulty,
      topics: problem.topics,
      search,
      title: problem.title,
      sourceId: problem.sourceId,
      platform,
      solvedAt: problem.solvedAt,
      solutions: problem.solutions.length,
      href: withBase(`problems/${problem.id}`),
    };
  });
}
