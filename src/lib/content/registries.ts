import { parse } from "yaml";
import { z } from "zod";

import { ContentError, describeError, describeZodError } from "./errors.ts";

const key = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "keys use lowercase letters, digits and hyphens");

const platformSchema = z.strictObject({
  label: z.string().min(1),
  homepage: z.url(),
  difficulty: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("labels") }),
    z
      .strictObject({
        type: z.literal("rating"),
        easyBelow: z.number().int().positive(),
        hardFrom: z.number().int().positive(),
      })
      .refine((value) => value.easyBelow < value.hardFrom, {
        path: ["hardFrom"],
        message: "hardFrom must be greater than easyBelow",
      }),
  ]),
});

const languageSchema = z.strictObject({
  label: z.string().min(1),
  extension: z.string().regex(/^[a-z0-9]+$/, "use lowercase letters and digits, without the dot"),
  highlighter: z.string().min(1),
});

const topicSchema = z.strictObject({ label: z.string().min(1) });

export type Platform = z.infer<typeof platformSchema>;
export type Language = z.infer<typeof languageSchema>;
export type Topic = z.infer<typeof topicSchema>;

export interface Registries {
  platforms: Record<string, Platform>;
  languages: Record<string, Language>;
  topics: Record<string, Topic>;
}

export interface RegistryFiles {
  platforms: string;
  languages: string;
  topics: string;
}

function parseRegistry<T extends z.ZodType>(file: string, text: string, entry: T) {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    throw new ContentError(file, describeError(error), { cause: error });
  }
  const result = z.record(key, entry).safeParse(data);
  if (!result.success) throw new ContentError(file, describeZodError(result.error));
  return result.data as Record<string, z.infer<T>>;
}

export function parseRegistries(files: RegistryFiles): Registries {
  return {
    platforms: parseRegistry("platforms.yml", files.platforms, platformSchema),
    languages: parseRegistry("languages.yml", files.languages, languageSchema),
    topics: parseRegistry("topics.yml", files.topics, topicSchema),
  };
}
