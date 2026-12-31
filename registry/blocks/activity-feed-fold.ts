import { type ActivityEvent, timeOf } from "@/components/presets/activity-feed-state";

export interface ActivityRow {
  key: string;
  /** Newest first. One event, or several that are told as one. */
  events: ActivityEvent[];
  /** What the events have in common: the same person did it to many things, many people did it to one thing, or one person did it again and again. */
  fold?: "things" | "people" | "times";
}

/** Two events of a kind are less than three things to read, so they stay as they are. */
const atLeast = 3;
/** A longer break than this starts a new row. */
const longestBreak = 2 * 60 * 60 * 1000;

const folds = [
  ["times", (event: ActivityEvent) => event.person && event.thing && [event.person.id, event.action, event.thing.id]],
  ["things", (event: ActivityEvent) => event.person && event.thing && event.many && [event.person.id, event.action, event.many, event.rest]],
  ["people", (event: ActivityEvent) => event.person && event.thing && [event.action, event.thing.id, event.rest]],
] as const;

/** Similar events fold also when something else happened between them. The row stands where the newest of them was. */
export function foldDay(day: string, events: ActivityEvent[]): ActivityRow[] {
  const rows: ActivityRow[] = [];
  let left = events;
  for (const [fold, sameness] of folds) {
    const groups = new Map<string, ActivityEvent[][]>();
    for (const event of left) {
      const same = !event.text && sameness(event);
      if (!same) continue;
      const key = JSON.stringify(same);
      const runs = groups.get(key) ?? [];
      const last = runs.at(-1);
      if (last && timeOf(last[last.length - 1]) - timeOf(event) <= longestBreak) last.push(event);
      else runs.push([event]);
      groups.set(key, runs);
    }
    const used = new Set<ActivityEvent>();
    for (const [key, runs] of groups) {
      runs.forEach((run, index) => {
        if (run.length < atLeast) return;
        run.forEach((event) => used.add(event));
        // Counted from the oldest, so the key stays when newer events come in.
        rows.push({ key: `${day} ${fold} ${key} ${runs.length - index}`, events: run, fold });
      });
    }
    left = left.filter((event) => !used.has(event));
  }
  return [...rows, ...left.map((event) => ({ key: event.id, events: [event] }))].sort((a, b) => timeOf(b.events[0]) - timeOf(a.events[0]));
}

/** The day somewhere on earth, as 2026-05-14. */
export const dayOf = (time: number, timeZone?: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(time);

export function nameOfDay(day: string, today: string, locale: string) {
  const noon = Date.parse(`${day}T12:00Z`);
  const daysAgo = Math.round((Date.parse(`${today}T12:00Z`) - noon) / 86_400_000);
  if (daysAgo === 0 || daysAgo === 1) {
    const word = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-daysAgo, "day");
    return word.charAt(0).toLocaleUpperCase(locale) + word.slice(1);
  }
  const year = day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric";
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year }).format(noon);
}

export function foldByDay(events: ActivityEvent[], timeZone?: string) {
  const days = new Map<string, ActivityEvent[]>();
  for (const event of events) {
    const day = dayOf(timeOf(event), timeZone);
    const same = days.get(day);
    if (same) same.push(event);
    else days.set(day, [event]);
  }
  return [...days].map(([day, own]) => ({ day, rows: foldDay(day, own) }));
}
