import type { ZodError } from "zod";

/** Every content failure starts with the thing that failed: a problem ID or a file name. */
export class ContentError extends Error {
  readonly subject: string;
  readonly detail: string;

  constructor(subject: string, detail: string, options?: ErrorOptions) {
    super(`${subject}: ${detail}`, options);
    this.name = "ContentError";
    this.subject = subject;
    this.detail = detail;
  }
}

export function describeZodError(error: ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.join(".");
      return path ? `${path}: ${issue.message}` : issue.message;
    })
    .join("; ");
}

export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
