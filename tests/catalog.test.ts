import { describe, expect, it } from "vitest";
import { filterProblems } from "../src/lib/catalog.ts";

const rows = [
  {
    id: "leetcode/two-sum",
    source: "leetcode",
    difficulty: "easy",
    topics: ["array"],
    search: "Two Sum LeetCode Python Practice Set",
  },
  {
    id: "codeforces/watermelon",
    source: "codeforces",
    difficulty: "easy",
    topics: ["math"],
    search: "Watermelon 800",
  },
];

describe("filterProblems", () => {
  it("matches trimmed case-insensitive text across the prepared search fields", () => {
    expect(
      filterProblems(rows, {
        query: " PYTHON ",
        source: "",
        difficulty: "",
        topic: "",
      }).map((row) => row.id),
    ).toEqual(["leetcode/two-sum"]);
  });
  it("combines search and filters with AND", () => {
    expect(
      filterProblems(rows, {
        query: "two",
        source: "leetcode",
        difficulty: "easy",
        topic: "array",
      }),
    ).toHaveLength(1);
    expect(
      filterProblems(rows, {
        query: "two",
        source: "codeforces",
        difficulty: "easy",
        topic: "array",
      }),
    ).toHaveLength(0);
  });
});
