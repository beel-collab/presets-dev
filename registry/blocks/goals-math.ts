export interface GoalUpdate {
  id: string;
  /** The day, such as "2026-12-04". */
  date: string;
  value: number;
  note?: string;
  by?: string;
}

export interface Goal {
  id: string;
  name: string;
  owner: string;
  /** The number at the start and the number to reach. It may also go down, such as a waiting time. */
  from: number;
  to: number;
  /** The first and the last day. */
  starts: string;
  ends: string;
  /** What is counted, such as "apps". Leave it out for money. */
  unit?: string;
  format?: Intl.NumberFormatOptions;
  /** Oldest first. The last one is the number of now. */
  updates: GoalUpdate[];
}

const dayLength = 86_400_000;
export const daysFrom = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / dayLength);
export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * dayLength).toISOString().slice(0, 10);

export const valueOf = ({ updates, from }: Goal) => updates.at(-1)?.value ?? from;

/** How much of the way is done, from 0 to 1. It is below 0 when things got worse, and over 1 after the goal. */
export const shareOf = ({ from, to }: Goal, value: number) => (from === to ? 1 : (value - from) / (to - from));

/** How much of the time is over, from 0 to 1. */
export function timeOf({ starts, ends }: Goal, today: string) {
  const length = daysFrom(starts, ends);
  return Math.min(Math.max(length > 0 ? daysFrom(starts, today) / length : Number(today >= ends), 0), 1);
}

export type GoalState = "reached" | "on time" | "behind" | "stuck" | "missed" | "waiting";

/** If a goal is on time. It goes on at the speed it had since the first day, and finish is the day it then arrives. */
export function judge(goal: Goal, value: number, today: string): { state: GoalState; finish?: string; daysLate: number } {
  const share = shareOf(goal, value);
  const passed = daysFrom(goal.starts, today);
  if (share >= 1) return { state: "reached", daysLate: 0 };
  if (today > goal.ends) return { state: "missed", daysLate: daysFrom(goal.ends, today) };
  // On the first day no time is over yet, so there is no speed to judge.
  if (passed <= 0) return { state: "waiting", daysLate: 0 };
  if (share <= 0) return { state: "stuck", daysLate: 0 };
  // At a very slow speed the day would be hundreds of years away, which no calendar can write.
  const finish = addDays(goal.starts, Math.min(Math.ceil(passed / share), 36_500));
  const daysLate = Math.max(daysFrom(goal.ends, finish), 0);
  return { state: daysLate > 0 ? "behind" : "on time", finish, daysLate };
}
