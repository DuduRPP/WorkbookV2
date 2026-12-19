import { parse } from "yaml";
import { z } from "zod";

import { ContentError, describeError, describeZodError } from "./errors.ts";
import type { Platform, Registries } from "./registries.ts";
import { parseSolutions, type Solution, type SolutionFile } from "./solutions.ts";

export type Difficulty = "easy" | "medium" | "hard";

const frontmatterSchema = z.strictObject({
  title: z.string().min(1),
  source: z.string().min(1),
  sourceId: z.string().min(1),
  url: z.url(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  rating: z.number().int().positive().optional(),
  topics: z.array(z.string().min(1)).min(1),
  solvedAt: z.iso.date(),
});

type Frontmatter = z.infer<typeof frontmatterSchema>;

export interface RawProblem {
  source: string;
  slug: string;
  /** Contents of problem.md, or undefined when the file is missing. */
  markdown: string | undefined;
  solutionFiles: SolutionFile[];
}

export interface ParsedProblem {
  id: string;
  source: string;
  slug: string;
  title: string;
  sourceId: string;
  url: string;
  difficulty: Difficulty;
  rating?: number;
  topics: string[];
  solvedAt: string;
  explanation: string;
  solutions: Solution[];
}

export function deriveDifficulty(
  platform: Platform,
  fields: { difficulty?: Difficulty | undefined; rating?: number | undefined },
): Difficulty {
  const { difficulty } = platform;
  if (difficulty.type === "labels") {
    if (fields.difficulty === undefined || fields.rating !== undefined) {
      throw new Error("this platform uses difficulty labels: set difficulty and remove rating");
    }
    return fields.difficulty;
  }
  if (fields.rating === undefined || fields.difficulty !== undefined) {
    throw new Error("this platform uses ratings: set rating and remove difficulty");
  }
  if (fields.rating < difficulty.easyBelow) return "easy";
  if (fields.rating >= difficulty.hardFrom) return "hard";
  return "medium";
}

function splitFrontmatter(markdown: string): { data: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(markdown);
  if (!match) throw new Error("problem.md must start with YAML frontmatter between --- lines");
  return { data: parse(match[1] ?? ""), body: (match[2] ?? "").trim() };
}

function validate(raw: RawProblem, registries: Registries): ParsedProblem {
  if (raw.markdown === undefined) throw new Error("problem.md is missing");
  const { data, body } = splitFrontmatter(raw.markdown);
  const result = frontmatterSchema.safeParse(data);
  if (!result.success) throw new Error(describeZodError(result.error));
  const meta: Frontmatter = result.data;

  const platform = registries.platforms[meta.source];
  if (!platform) throw new Error(`source "${meta.source}" is not in platforms.yml`);
  if (meta.source !== raw.source) {
    throw new Error(`source "${meta.source}" does not match its directory "${raw.source}"`);
  }
  for (const topic of meta.topics) {
    if (!registries.topics[topic]) throw new Error(`topic "${topic}" is not in topics.yml`);
  }

  const difficulty = deriveDifficulty(platform, meta);
  if (raw.solutionFiles.length === 0) {
    throw new Error("no solution file next to problem.md. Add one such as typescript-1.ts");
  }

  return {
    id: `${raw.source}/${raw.slug}`,
    source: raw.source,
    slug: raw.slug,
    title: meta.title,
    sourceId: meta.sourceId,
    url: meta.url,
    difficulty,
    ...(meta.rating === undefined ? {} : { rating: meta.rating }),
    topics: meta.topics,
    solvedAt: meta.solvedAt,
    explanation: body,
    solutions: parseSolutions(raw.solutionFiles, registries.languages),
  };
}

/** Validates one problem. Any failure is a ContentError that starts with the problem ID. */
export function parseProblem(raw: RawProblem, registries: Registries): ParsedProblem {
  try {
    return validate(raw, registries);
  } catch (error) {
    throw new ContentError(`${raw.source}/${raw.slug}`, describeError(error), { cause: error });
  }
}
