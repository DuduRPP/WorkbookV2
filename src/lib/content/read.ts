import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import type { RawProblem } from "./problem.ts";
import type { RegistryFiles } from "./registries.ts";

export interface RawContent {
  registries: RegistryFiles;
  problems: RawProblem[];
  lists: Array<{ fileName: string; text: string }>;
}

export function resolveContentRoot(): string {
  return resolve(process.env["WORKBOOK_CONTENT_ROOT"] ?? process.cwd());
}

async function entries(directory: string) {
  try {
    return (await readdir(directory, { withFileTypes: true })).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function readIfExists(file: string): Promise<string | undefined> {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

/** The only module that touches the filesystem. Directories starting with `_` are skipped. */
export async function readContentRoot(root: string = resolveContentRoot()): Promise<RawContent> {
  const registryFile = async (name: string) => {
    const text = await readIfExists(join(root, name));
    if (text === undefined) throw new Error(`${name}: file is missing from ${root}`);
    return text;
  };

  const registries: RegistryFiles = {
    platforms: await registryFile("platforms.yml"),
    languages: await registryFile("languages.yml"),
    topics: await registryFile("topics.yml"),
  };

  const problems: RawProblem[] = [];
  for (const source of await entries(join(root, "problems"))) {
    if (!source.isDirectory() || source.name.startsWith("_")) continue;
    for (const problem of await entries(join(root, "problems", source.name))) {
      if (!problem.isDirectory() || problem.name.startsWith("_")) continue;
      const directory = join(root, "problems", source.name, problem.name);
      const files = (await entries(directory)).filter((entry) => entry.isFile());
      problems.push({
        source: source.name,
        slug: problem.name,
        markdown: await readIfExists(join(directory, "problem.md")),
        solutionFiles: await Promise.all(
          files
            .filter((entry) => entry.name !== "problem.md")
            .map(async (entry) => ({
              fileName: entry.name,
              code: await readFile(join(directory, entry.name), "utf8"),
            })),
        ),
      });
    }
  }

  const lists = await Promise.all(
    (await entries(join(root, "lists")))
      .filter((entry) => entry.isFile() && entry.name.endsWith(".yml"))
      .map(async (entry) => ({
        fileName: `lists/${entry.name}`,
        text: await readFile(join(root, "lists", entry.name), "utf8"),
      })),
  );

  return { registries, problems, lists };
}
