const ZONE = "America/Sao_Paulo";
const DAY_MS = 86_400_000;

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The Sao Paulo calendar date (YYYY-MM-DD) of an instant. */
export function saoPauloDate(now: Date): string {
  const parts = Object.fromEntries(formatter.formatToParts(now).map((part) => [part.type, part.value]));
  return `${parts["year"]}-${parts["month"]}-${parts["day"]}`;
}

/** Whole days since the epoch for a YYYY-MM-DD date, so day gaps are plain subtraction. */
export function epochDay(date: string): number {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}
