import { describe, expect, it } from "vitest";

import { loadWorkbook } from "../../src/lib/content/index.ts";
import { ContentError } from "../../src/lib/content/errors.ts";
import { TWO_SUM, addFile, copyFixture } from "../support/workbook.ts";

describe("solution filenames", () => {
  it.each([
    ["ruby-1.rb", /ruby/],
    ["python-01.py", /python-01\.py/],
    ["python-1.js", /\.py/],
    ["python.py", /python\.py/],
  ])("rejects %s", async (name, detail) => {
    const root = await copyFixture();
    await addFile(root, `${TWO_SUM}/${name}`, "x = 1\n");
    const promise = loadWorkbook(root);
    await expect(promise).rejects.toBeInstanceOf(ContentError);
    await expect(promise).rejects.toThrow(/^leetcode\/two-sum:/);
    await expect(promise).rejects.toThrow(detail);
  });

  it("loads two solutions in one language with different ordinals", async () => {
    const root = await copyFixture();
    await addFile(root, `${TWO_SUM}/python-3.py`, "x = 1\n");
    const workbook = await loadWorkbook(root);
    const labels = workbook.problems
      .find((problem) => problem.id === "leetcode/two-sum")
      ?.solutions.map((solution) => solution.label);
    expect(labels).toEqual(["Python 1", "Python 3", "TypeScript 1", "TypeScript 2"]);
  });
});
