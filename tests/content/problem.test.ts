import { describe, expect, it } from "vitest";

import { loadWorkbook } from "../../src/lib/content/index.ts";
import { ContentError } from "../../src/lib/content/errors.ts";
import { TWO_SUM, TWO_SUM_MD, WATERMELON_MD, addFile, copyFixture, editFile, removeFile } from "../support/workbook.ts";

async function rejection(root: string): Promise<ContentError> {
  try {
    await loadWorkbook(root);
  } catch (error) {
    if (error instanceof ContentError) return error;
    throw error;
  }
  throw new Error("expected loadWorkbook to throw");
}

async function rejectsWith(
  change: (root: string) => Promise<void>,
  detail: RegExp,
  subject = "leetcode/two-sum",
) {
  const root = await copyFixture();
  await change(root);
  const error = await rejection(root);
  expect(error.message.startsWith(`${subject}:`)).toBe(true);
  expect(error.message).toMatch(detail);
}

const twoSum = (change: (text: string) => string) => (root: string) =>
  editFile(root, TWO_SUM_MD, change);

describe("problem frontmatter", () => {
  it("names the problem and solvedAt for a bad date", () =>
    rejectsWith(twoSum((t) => t.replace("solvedAt: 2026-07-13", 'solvedAt: "yesterday"')), /solvedAt/));

  it("rejects missing and empty topics", async () => {
    await rejectsWith(twoSum((t) => t.replace("topics: [array, hash-table]\n", "")), /topics/);
    await rejectsWith(twoSum((t) => t.replace("[array, hash-table]", "[]")), /topics/);
  });

  it("rejects an unknown topic, an unknown source and a source that does not match the directory", async () => {
    await rejectsWith(twoSum((t) => t.replace("hash-table]", "nonsense]")), /nonsense/);
    await rejectsWith(twoSum((t) => t.replace("source: leetcode", "source: nowhere")), /nowhere/);
    await rejectsWith(twoSum((t) => t.replace("source: leetcode", "source: hackerrank")), /hackerrank/);
  });

  it("enforces difficulty by platform kind", async () => {
    await rejectsWith(twoSum((t) => t.replace("difficulty: easy", "rating: 800")), /rating/);
    await rejectsWith(twoSum((t) => t.replace("difficulty: easy\n", "")), /difficulty/);
    await rejectsWith(twoSum((t) => t.replace("difficulty: easy", "difficulty: easy\nrating: 800")), /rating/);
    await rejectsWith(
      (root) => editFile(root, WATERMELON_MD, (t) => t.replace("rating: 800", "difficulty: easy")),
      /rating/,
      "codeforces/watermelon",
    );
    await rejectsWith(
      (root) => editFile(root, WATERMELON_MD, (t) => t.replace("rating: 800", "rating: 800\ndifficulty: easy")),
      /difficulty/,
      "codeforces/watermelon",
    );
    await rejectsWith(
      (root) => editFile(root, WATERMELON_MD, (t) => t.replace("rating: 800\n", "")),
      /rating/,
      "codeforces/watermelon",
    );
  });

  it("rejects unknown frontmatter keys", () =>
    rejectsWith(twoSum((t) => t.replace("solvedAt:", "notes: typo\nsolvedAt:")), /notes/));

  it("rejects a problem without frontmatter", () =>
    rejectsWith(twoSum(() => "just text\n"), /frontmatter/));
});

describe("problem files", () => {
  it("rejects a problem with no solution file", () =>
    rejectsWith(async (root) => {
      for (const name of ["python-1.py", "typescript-1.ts", "typescript-2.ts"]) {
        await removeFile(root, `${TWO_SUM}/${name}`);
      }
    }, /solution/));

  it("rejects a directory without problem.md", () =>
    rejectsWith((root) => removeFile(root, TWO_SUM_MD), /problem\.md/));

  it("skips underscore directories and non-directories", async () => {
    const root = await copyFixture();
    await addFile(root, "problems/_template/problem.md", "not valid\n");
    await addFile(root, "problems/.gitkeep", "");
    await expect(loadWorkbook(root)).resolves.toBeDefined();
  });
});
