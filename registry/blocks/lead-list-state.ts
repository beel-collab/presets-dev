export interface Reason {
  /** In plain words, such as "Asked for a price yesterday". */
  text: string;
  /** What it adds to the score. Below zero when it speaks against a talk now. */
  points: number;
}

/** What people did with a lead. */
export interface LeadStep {
  /** A note after a talk, a call on a day, or not now. */
  kind: "note" | "call" | "later";
  /** The day people did this. */
  on: string;
  note: string;
  /** The day the lead comes back, for a call and for not now. */
  date?: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  /** What they are interested in, in one line. */
  wants: string;
  /** What the deal could bring. */
  value?: number;
  /** How they found you, such as "Website form". */
  source?: string;
  /** What you want to do next, and by which day. */
  next?: { text: string; date?: string };
  phone?: string;
  email?: string;
  /** Why to talk to them. The points add up to the score. */
  reasons: Reason[];
  /** What happened so far, oldest first. */
  history?: LeadStep[];
}

export interface Ranked {
  lead: Lead;
  history: LeadStep[];
  reasons: Reason[];
  score: number;
  /** What to do next. A planned call takes the place of what the lead came with. */
  next?: Lead["next"];
  /** The step this lead waits for. It is not in the list until that day. */
  waits?: LeadStep;
}

/** Adds what people did to the reasons, so the score always explains itself. Change the points to what fits you. */
export function rank(lead: Lead, history: LeadStep[], today: string): Ranked {
  const last = history.at(-1);
  const reasons = [...lead.reasons];
  const score = () => reasons.reduce((sum, { points }) => sum + points, 0);
  if (last?.kind === "note" && last.on === today) reasons.push({ text: "You talked today", points: -Math.min(Math.max(score(), 0), 50) });
  const waits = last?.date && last.date > today ? last : undefined;
  if (last?.date && !waits) reasons.unshift(last.kind === "call" ? { text: "You planned to call now", points: 40 } : { text: "You wanted to try again now", points: 20 });
  return { lead, history, reasons, score: score(), waits, next: last?.kind === "call" ? { text: "Call", date: last.date } : lead.next };
}

export const byScore = (a: Ranked, b: Ranked) => b.score - a.score || (b.lead.value ?? 0) - (a.lead.value ?? 0);
export const byDate = (a: Ranked, b: Ranked) => (a.waits?.date ?? "").localeCompare(b.waits?.date ?? "");

export interface DayChoice {
  label: string;
  date: string;
}

/** The days in the two menus, counted from today. */
export function dayChoices(kind: "call" | "later", today: string): DayChoice[] {
  const start = new Date(`${today}T00:00:00Z`);
  const add = (days: number, months = 0) => {
    const date = new Date(start);
    if (months) {
      // January 31 and one month is the last day of February.
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() + months);
      date.setUTCDate(Math.min(start.getUTCDate(), new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()));
    }
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const toMonday = (8 - start.getUTCDay()) % 7 || 7;
  const all =
    kind === "call"
      ? [
          { label: "Tomorrow", date: add(1) },
          { label: "On Monday", date: add(toMonday) },
          { label: "In two weeks", date: add(14) },
        ]
      : [
          { label: "In two weeks", date: add(14) },
          { label: "In a month", date: add(0, 1) },
          { label: "In three months", date: add(0, 3) },
        ];
  return all.filter(({ date }, index) => all.findIndex((one) => one.date === date) === index);
}

/** How far away the day of the next step is, in words. */
export function writeDue(date: string, today: string, day: (date: string) => string) {
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  const isLate = days < 0;
  return { isLate, text: isLate ? `${-days} ${days === -1 ? "day" : "days"} late` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : day(date) };
}

export const dayWriter = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const write = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  return (date: string) => write.format(new Date(`${date}T00:00:00Z`));
};
