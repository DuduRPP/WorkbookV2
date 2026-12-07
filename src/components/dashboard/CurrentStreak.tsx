import { useSyncExternalStore } from "react";
import { computeProgress, type SolvedProblem } from "../../lib/progress.ts";
const subscribe = () => () => {};
export default function CurrentStreak({
  problems,
  initial,
}: {
  problems: SolvedProblem[];
  initial: number;
}) {
  const value = useSyncExternalStore(
    subscribe,
    () => computeProgress(problems, new Date()).currentStreak,
    () => initial,
  );
  return <>{value} days</>;
}
