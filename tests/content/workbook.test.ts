import { describe, expect, it } from "vitest";

import { deriveDifficulty } from "../../src/lib/content/problem.ts";
import { loadWorkbook } from "../../src/lib/content/index.ts";
import { addFile, copyFixture, fixtureRoot } from "../support/workbook.ts";

describe("loadWorkbook with the populated fixture", () => {
  it("loads problems with ordered, labelled solutions", async () => {
    const workbook = await loadWorkbook(fixtureRoot);
    expect(workbook.problems.map((problem) => problem.id)).toEqual([
      "codeforces/watermelon",
      "leetcode/two-sum",
    ]);
    const twoSum = workbook.problems.find((problem) => problem.id === "leetcode/two-sum");
    expect(twoSum?.solutions.map((solution) => solution.label)).toEqual([
      "Python",
      "TypeScript 1",
      "TypeScript 2",
    ]);
    expect(twoSum?.difficulty).toBe("easy");
    expect(twoSum?.explanation).toContain("hash table");
    expect(twoSum?.solutions[0]?.code).toContain("def two_sum");
  });

  it("maps a Codeforces rating to the shared difficulty", async () => {
    const workbook = await loadWorkbook(fixtureRoot);
    const watermelon = workbook.problems.find((problem) => problem.id === "codeforces/watermelon");
    expect(watermelon?.difficulty).toBe("easy");
    expect(watermelon?.rating).toBe(800);
  });

  it("keeps list order and links problems back to their lists", async () => {
    const workbook = await loadWorkbook(fixtureRoot);
    expect(workbook.lists).toHaveLength(1);
    expect(workbook.lists[0]).toMatchObject({
      slug: "practice",
      title: "Practice Set",
      sections: [{ title: "Foundations", problems: ["leetcode/two-sum", "codeforces/watermelon"] }],
    });
    for (const problem of workbook.problems) {
      expect(problem.lists).toEqual([{ slug: "practice", title: "Practice Set" }]);
    }
  });

  it("rejects a list that names an unknown problem, naming the list file", async () => {
    const root = await copyFixture();
    await addFile(root, "lists/broken.yml", "title: Broken\nsections:\n  - title: S\n    problems: [leetcode/ghost]\n");
    await expect(loadWorkbook(root)).rejects.toThrow(/^lists\/broken\.yml:.*leetcode\/ghost/s);
  });
});

describe("deriveDifficulty", () => {
  const rating = { label: "Codeforces", homepage: "https://codeforces.com", difficulty: { type: "rating", easyBelow: 1200, hardFrom: 1800 } } as const;

  it.each([
    [1199, "easy"],
    [1200, "medium"],
    [1799, "medium"],
    [1800, "hard"],
  ])("maps rating %i to %s", (value, expected) => {
    expect(deriveDifficulty(rating, { rating: value })).toBe(expected);
  });

  it("reads thresholds from the registry", () => {
    expect(deriveDifficulty({ ...rating, difficulty: { ...rating.difficulty, easyBelow: 1000, hardFrom: 1500 } }, { rating: 1100 })).toBe("medium");
    expect(deriveDifficulty({ ...rating, difficulty: { ...rating.difficulty, easyBelow: 1000, hardFrom: 1500 } }, { rating: 1500 })).toBe("hard");
  });
});
