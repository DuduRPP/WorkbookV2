import { cp, mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach } from "vitest";

export const fixtureRoot = resolve(import.meta.dirname, "../fixtures/populated-workbook");
export const repoRoot = resolve(import.meta.dirname, "../..");

const roots: string[] = [];

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

/** Copies the read-only fixture to a temp directory so a test can mutate it. */
export async function copyFixture(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "workbook-"));
  roots.push(root);
  await cp(fixtureRoot, root, { recursive: true });
  return root;
}

export async function editFile(
  root: string,
  path: string,
  change: (text: string) => string,
): Promise<void> {
  const file = join(root, path);
  await writeFile(file, change(await readFile(file, "utf8")));
}

export async function addFile(root: string, path: string, text: string): Promise<void> {
  const file = join(root, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text);
}

export async function removeFile(root: string, path: string): Promise<void> {
  await rm(join(root, path));
}

export const TWO_SUM = "problems/leetcode/two-sum";
export const TWO_SUM_MD = `${TWO_SUM}/problem.md`;
export const WATERMELON_MD = "problems/codeforces/watermelon/problem.md";
