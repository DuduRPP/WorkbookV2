import { parse } from "yaml";
import { z } from "zod";

import { ContentError, describeError, describeZodError } from "./errors.ts";

const listSchema = z.strictObject({
  title: z.string().min(1),
  sections: z
    .array(z.strictObject({ title: z.string().min(1), problems: z.array(z.string().min(1)) }))
    .min(1, "a list needs at least one section"),
});

export interface CuratedList {
  slug: string;
  title: string;
  sections: Array<{ title: string; problems: string[] }>;
}

/** `fileName` is relative to the content root, for example `lists/practice.yml`. */
export function parseList(fileName: string, text: string): CuratedList {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    throw new ContentError(fileName, describeError(error), { cause: error });
  }
  const result = listSchema.safeParse(data);
  if (!result.success) throw new ContentError(fileName, describeZodError(result.error));
  const slug = fileName.replace(/^.*\//, "").replace(/\.yml$/, "");
  return { slug, ...result.data };
}
