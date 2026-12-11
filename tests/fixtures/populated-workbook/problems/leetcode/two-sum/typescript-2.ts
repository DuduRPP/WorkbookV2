export function twoSumBruteForce(values: number[], target: number): [number, number] | undefined {
  for (let left = 0; left < values.length; left += 1) {
    for (let right = left + 1; right < values.length; right += 1) {
      if (values[left] + values[right] === target) return [left, right];
    }
  }
}
