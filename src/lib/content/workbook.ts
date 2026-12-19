import { ContentError } from "./errors.ts";
import type { CuratedList } from "./list.ts";
import type { ParsedProblem } from "./problem.ts";
import type { Registries } from "./registries.ts";

export interface ListBacklink {
  slug: string;
  title: string;
}

export interface Problem extends ParsedProblem {
  lists: ListBacklink[];
}

export interface Workbook {
  registries: Registries;
  problems: Problem[];
  lists: CuratedList[];
}

/** Sorts, checks list references and derives the list backlinks. Pure. */
export function buildWorkbook(input: {
  registries: Registries;
  problems: ParsedProblem[];
  lists: CuratedList[];
}): Workbook {
  const known = new Set(input.problems.map((problem) => problem.id));
  const backlinks = new Map<string, ListBacklink[]>();

  const lists = [...input.lists].sort((a, b) => a.slug.localeCompare(b.slug));
  for (const list of lists) {
    for (const id of list.sections.flatMap((section) => section.problems)) {
      if (!known.has(id)) {
        throw new ContentError(`lists/${list.slug}.yml`, `unknown problem "${id}"`);
      }
      const links = backlinks.get(id) ?? [];
      if (!links.some((link) => link.slug === list.slug)) {
        links.push({ slug: list.slug, title: list.title });
      }
      backlinks.set(id, links);
    }
  }

  const problems = [...input.problems]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((problem) => ({ ...problem, lists: backlinks.get(problem.id) ?? [] }));

  return { registries: input.registries, problems, lists };
}
