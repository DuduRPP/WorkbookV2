import { describe, expect, it } from "vitest";

import { parseRegistries } from "../../src/lib/content/registries.ts";
import { ContentError } from "../../src/lib/content/errors.ts";

const platforms = `leetcode:
  label: LeetCode
  homepage: https://leetcode.com
  difficulty:
    type: labels
codeforces:
  label: Codeforces
  homepage: https://codeforces.com
  difficulty:
    type: rating
    easyBelow: 1200
    hardFrom: 1800
`;
const languages = `typescript:
  label: TypeScript
  extension: ts
  highlighter: typescript
`;
const topics = `array:
  label: Array
`;

function parse(overrides: Partial<Record<"platforms" | "languages" | "topics", string>>) {
  return parseRegistries({ platforms, languages, topics, ...overrides });
}

function failure(run: () => unknown): ContentError {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error;
    throw error;
  }
  throw new Error("expected a ContentError");
}

describe("parseRegistries", () => {
  it("parses valid registries", () => {
    const registries = parse({});
    expect(Object.keys(registries.platforms)).toEqual(["leetcode", "codeforces"]);
    expect(registries.platforms.codeforces?.difficulty).toEqual({
      type: "rating",
      easyBelow: 1200,
      hardFrom: 1800,
    });
  });

  it("rejects duplicate keys naming the file", () => {
    const error = failure(() => parse({ topics: `${topics}array:\n  label: Again\n` }));
    expect(error.message).toMatch(/^topics\.yml:/);
  });

  it("rejects unknown keys naming the file", () => {
    const error = failure(() =>
      parse({ languages: languages.replace("highlighter:", "color: red\n  highlighter:") }),
    );
    expect(error.message).toMatch(/^languages\.yml:.*color/s);
  });

  it("rejects invalid entries naming the file", () => {
    expect(failure(() => parse({ platforms: platforms.replace("https://leetcode.com", "nope") })).message)
      .toMatch(/^platforms\.yml:.*homepage/s);
    expect(failure(() => parse({ languages: languages.replace("ts", "TS!") })).message)
      .toMatch(/^languages\.yml:.*extension/s);
    expect(failure(() => parse({ topics: "Bad Key:\n  label: Bad\n" })).message)
      .toMatch(/^topics\.yml:/);
  });

  it("rejects thresholds where easyBelow is not below hardFrom", () => {
    const error = failure(() => parse({ platforms: platforms.replace("hardFrom: 1800", "hardFrom: 1200") }));
    expect(error.message).toMatch(/^platforms\.yml:.*hardFrom/s);
  });

  it("rejects malformed yaml and a non-mapping document", () => {
    expect(failure(() => parse({ topics: "array: [" })).message).toMatch(/^topics\.yml:/);
    expect(failure(() => parse({ topics: "- array" })).message).toMatch(/^topics\.yml:/);
  });
});
