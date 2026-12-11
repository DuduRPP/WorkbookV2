import { describe, expect, it } from "vitest";

import { withBase } from "../src/lib/paths.ts";

describe("withBase", () => {
  it("prefixes the base and ends with a slash", () => {
    expect(withBase("problems/leetcode/two-sum")).toBe("/WorkbookV2/problems/leetcode/two-sum/");
    expect(withBase("/problems/leetcode/two-sum/")).toBe("/WorkbookV2/problems/leetcode/two-sum/");
  });

  it("maps the root to the base", () => {
    expect(withBase("")).toBe("/WorkbookV2/");
    expect(withBase("/")).toBe("/WorkbookV2/");
  });
});
