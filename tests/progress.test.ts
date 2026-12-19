import { describe, expect, it } from "vitest";

import { parseRegistries } from "../src/lib/content/registries.ts";
import { computeProgress } from "../src/lib/progress.ts";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fixtureRoot } from "./support/workbook.ts";

const NOW = new Date("2026-01-02T12:00:00-03:00");

function solved(count: number, date = "2026-01-01", source = "leetcode") {
  return Array.from({ length: count }, (_, index) => ({ id: `${source}/p${date}-${index}`, source, solvedAt: date }));
}

describe("computeProgress", () => {
  it("returns an empty state for zero problems", () => {
    expect(computeProgress([], NOW)).toEqual({
      solvedCount: 0,
      totalXp: 0,
      level: 1,
      levelXp: 0,
      xpToNextLevel: 100,
      currentStreak: 0,
      longestStreak: 0,
      history: [],
      platformTotals: [],
    });
  });

  it.each([
    [1, { totalXp: 10, level: 1, levelXp: 10, xpToNextLevel: 90 }],
    [9, { totalXp: 90, level: 1, levelXp: 90, xpToNextLevel: 10 }],
    [10, { totalXp: 100, level: 2, levelXp: 0, xpToNextLevel: 100 }],
    [11, { totalXp: 110, level: 2, levelXp: 10, xpToNextLevel: 90 }],
  ])("awards 10 XP per problem: %i problems", (count, expected) => {
    expect(computeProgress(solved(count), NOW)).toMatchObject({ solvedCount: count, ...expected });
  });

  it("counts a problem once however many solutions it has", () => {
    const problem = { id: "leetcode/two-sum", source: "leetcode", solvedAt: "2026-01-01", solutions: [1, 2, 3] };
    expect(computeProgress([problem], NOW).totalXp).toBe(10);
  });

  it("counts consecutive days ending today", () => {
    const problems = [...solved(1, "2026-01-01"), ...solved(1, "2026-01-02")];
    expect(computeProgress(problems, NOW)).toMatchObject({ currentStreak: 2, longestStreak: 2 });
  });

  it("drops the current streak after a missed day but keeps the longest", () => {
    const problems = [...solved(1, "2025-12-29"), ...solved(1, "2025-12-30"), ...solved(1, "2025-12-31")];
    expect(computeProgress(problems, NOW)).toMatchObject({ currentStreak: 0, longestStreak: 3 });
  });

  it("keeps the streak when the last solve was yesterday", () => {
    expect(computeProgress([...solved(1, "2025-12-31"), ...solved(1, "2026-01-01")], NOW)).toMatchObject({
      currentStreak: 2,
    });
  });

  it("has no current streak when the latest date is in the future", () => {
    expect(computeProgress(solved(1, "2026-01-05"), NOW)).toMatchObject({ currentStreak: 0, longestStreak: 1 });
  });

  it("uses the Sao Paulo day, not UTC", () => {
    const lateNight = new Date("2026-03-01T02:30:00Z");
    expect(computeProgress(solved(1, "2026-02-28"), lateNight).currentStreak).toBe(1);
    expect(computeProgress(solved(1, "2026-02-27"), lateNight).currentStreak).toBe(1);
    expect(computeProgress(solved(1, "2026-02-26"), lateNight).currentStreak).toBe(0);
    expect(computeProgress(solved(1, "2026-03-01"), lateNight).currentStreak).toBe(0);
  });

  it("builds one ordered cumulative history point per date", () => {
    const problems = [...solved(1, "2026-01-02"), ...solved(2, "2026-01-01")];
    expect(computeProgress(problems, NOW).history).toEqual([
      { date: "2026-01-01", solved: 2 },
      { date: "2026-01-02", solved: 3 },
    ]);
  });

  it("totals only platforms with solves, sorted by key", () => {
    const problems = [...solved(1, "2026-01-01", "leetcode"), ...solved(2, "2026-01-01", "codeforces")];
    expect(computeProgress(problems, NOW).platformTotals).toEqual([
      { source: "codeforces", solved: 2 },
      { source: "leetcode", solved: 1 },
    ]);
  });
});

describe("registered platforms", () => {
  it("count is independent of solves", () => {
    const files = Object.fromEntries(
      ["platforms", "languages", "topics"].map((name) => [name, readFileSync(join(fixtureRoot, `${name}.yml`), "utf8")]),
    ) as { platforms: string; languages: string; topics: string };
    const registered = Object.keys(parseRegistries(files).platforms).length;
    expect(registered).toBe(3);
    expect(computeProgress([], NOW).platformTotals).toHaveLength(0);
  });
});
