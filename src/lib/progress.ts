import { epochDay, saoPauloDate } from "./date.ts";

export interface SolvedProblem {
  id: string;
  source: string;
  solvedAt: string;
}

export interface Progress {
  solvedCount: number;
  totalXp: number;
  level: number;
  levelXp: number;
  xpToNextLevel: number;
  currentStreak: number;
  longestStreak: number;
  /** One point per solve date, ordered, with the cumulative solved count. */
  history: Array<{ date: string; solved: number }>;
  /** Only platforms with at least one solve, sorted by key. */
  platformTotals: Array<{ source: string; solved: number }>;
}

const XP_PER_PROBLEM = 10;
const XP_PER_LEVEL = 100;

function streaks(dates: string[], today: string) {
  const days = [...new Set(dates)].map(epochDay).sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  let previous: number | undefined;
  for (const day of days) {
    run = previous !== undefined && day - previous === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  const gap = previous === undefined ? undefined : epochDay(today) - previous;
  return { current: gap === 0 || gap === 1 ? run : 0, longest };
}

/** Pure: every problem is solved, counts once, and `now` is explicit. */
export function computeProgress(problems: SolvedProblem[], now: Date): Progress {
  const ordered = [...problems].sort(
    (a, b) => a.solvedAt.localeCompare(b.solvedAt) || a.id.localeCompare(b.id),
  );
  const totalXp = ordered.length * XP_PER_PROBLEM;
  const levelXp = totalXp % XP_PER_LEVEL;

  const history = new Map<string, number>();
  const totals = new Map<string, number>();
  ordered.forEach((problem, index) => {
    history.set(problem.solvedAt, index + 1);
    totals.set(problem.source, (totals.get(problem.source) ?? 0) + 1);
  });

  const { current, longest } = streaks(
    ordered.map((problem) => problem.solvedAt),
    saoPauloDate(now),
  );

  return {
    solvedCount: ordered.length,
    totalXp,
    level: Math.floor(totalXp / XP_PER_LEVEL) + 1,
    levelXp,
    xpToNextLevel: XP_PER_LEVEL - levelXp,
    currentStreak: current,
    longestStreak: longest,
    history: [...history].map(([date, solved]) => ({ date, solved })),
    platformTotals: [...totals]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([source, solved]) => ({ source, solved })),
  };
}
