import { describe, expect, it } from "vitest";

import { ContentError } from "../../src/lib/content/errors.ts";
import { loadWorkbook } from "../../src/lib/content/index.ts";
import { addFile, copyFixture } from "../support/workbook.ts";

const list = (sections: string) => `title: Extra\n${sections}`;

describe("list manifests", () => {
  it.each([
    ["no sections", list("sections: []\n")],
    ["a missing sections key", "title: Extra\n"],
    ["an untitled section", list("sections:\n  - problems: []\n")],
  ])("rejects %s naming the file", async (_name, text) => {
    const root = await copyFixture();
    await addFile(root, "lists/extra.yml", text);
    const promise = loadWorkbook(root);
    await expect(promise).rejects.toBeInstanceOf(ContentError);
    await expect(promise).rejects.toThrow(/^lists\/extra\.yml:/);
  });

  it("accepts a section with an empty problem array", async () => {
    const root = await copyFixture();
    await addFile(root, "lists/extra.yml", list("sections:\n  - title: Later\n    problems: []\n"));
    const workbook = await loadWorkbook(root);
    expect(workbook.lists.find((item) => item.slug === "extra")?.sections).toEqual([
      { title: "Later", problems: [] },
    ]);
  });
});
