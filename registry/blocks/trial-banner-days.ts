export interface Trial {
  /** The first day, such as "2026-12-16". */
  start: string;
  /** The last day. Everything works until midnight. */
  end: string;
  /** The day you delete what people made. */
  deletedOn: string;
}

/** Many days, the last three days, the last day, after it, the week before you delete everything, and after that. */
export type TrialStage = "early" | "late" | "last" | "ended" | "leaving" | "deleted";

const lateDays = 3;
const leavingDays = 7;

const dayNumber = (day: string) => Date.parse(`${day.slice(0, 10)}T00:00:00Z`) / 86_400_000;

/** "2026-12-31" becomes "2027-01-01". */
export const dayAfter = (day: string) => new Date((dayNumber(day) + 1) * 86_400_000).toISOString().slice(0, 10);

/** Where the trial is. The days that are left count today too, so the last day has one. */
export function readTrial({ start, end, deletedOn }: Trial, today: string): { stage: TrialStage; left: number; length: number } {
  const length = Math.max(dayNumber(end) - dayNumber(start) + 1, 1);
  const left = Math.min(Math.max(dayNumber(end) - dayNumber(today) + 1, 0), length);
  const untilDeleted = dayNumber(deletedOn) - dayNumber(today);
  if (left > lateDays) return { stage: "early", left, length };
  if (left > 1) return { stage: "late", left, length };
  if (left === 1) return { stage: "last", left, length };
  return { stage: untilDeleted <= 0 ? "deleted" : untilDeleted <= leavingDays ? "leaving" : "ended", left, length };
}
