export function twoSum(values: number[], target: number): [number, number] | undefined {
  const seen = new Map<number, number>();

  for (const [index, value] of values.entries()) {
    const complementIndex = seen.get(target - value);
    if (complementIndex !== undefined) return [complementIndex, index];
    seen.set(value, index);
  }
}
