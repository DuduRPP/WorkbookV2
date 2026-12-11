import type { Language } from "./registries.ts";

export interface SolutionFile {
  fileName: string;
  code: string;
}

export interface Solution {
  fileName: string;
  code: string;
  language: string;
  ordinal: number;
  /** "TypeScript 2" when the problem has several in a language, otherwise "TypeScript". */
  label: string;
  highlighter: string;
}

const FILE_NAME = /^([a-z0-9][a-z0-9-]*)-(\d+)\.([a-z0-9]+)$/;

function parseSolutionFile(file: SolutionFile, languages: Record<string, Language>) {
  const match = FILE_NAME.exec(file.fileName);
  if (!match) {
    throw new Error(
      `${file.fileName} is not a solution filename. Use <language>-<ordinal>.<extension>, for example typescript-1.ts`,
    );
  }
  const [, language = "", ordinalText = "", extension = ""] = match;
  if (ordinalText.startsWith("0")) {
    throw new Error(`${file.fileName} has a leading zero in its ordinal. Use ${language}-${Number(ordinalText)}.${extension}`);
  }
  const definition = languages[language];
  if (!definition) {
    throw new Error(`${file.fileName} uses unregistered language "${language}". Add it to languages.yml`);
  }
  if (definition.extension !== extension) {
    throw new Error(`${file.fileName} must use .${definition.extension} for ${definition.label}`);
  }
  return { file, language, ordinal: Number(ordinalText), definition };
}

/** Parses solution files, ordered by language label then ordinal. */
export function parseSolutions(files: SolutionFile[], languages: Record<string, Language>): Solution[] {
  const parsed = files.map((file) => parseSolutionFile(file, languages));
  const perLanguage = new Map<string, number>();
  for (const { language } of parsed) perLanguage.set(language, (perLanguage.get(language) ?? 0) + 1);

  return parsed
    .map(({ file, language, ordinal, definition }) => ({
      fileName: file.fileName,
      code: file.code,
      language,
      ordinal,
      label: perLanguage.get(language) === 1 ? definition.label : `${definition.label} ${ordinal}`,
      highlighter: definition.highlighter,
      sortLabel: definition.label,
    }))
    .sort((left, right) => left.sortLabel.localeCompare(right.sortLabel) || left.ordinal - right.ordinal)
    .map(({ sortLabel: _sortLabel, ...solution }) => solution);
}
