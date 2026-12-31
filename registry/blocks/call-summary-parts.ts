export interface Speaker {
  id: string;
  name: string;
  src?: string;
}

/** What one person said, until somebody else spoke. Times are seconds from the start of the call. */
export interface Turn {
  id: string;
  speaker: string;
  from: number;
  to: number;
  text: string;
}

export interface CallPoint {
  id: string;
  /** A task has an owner. A question is still open. */
  kind: "decision" | "task" | "question";
  text: string;
  /** The id of the turn in which it was said. */
  turn: string;
  /** The exact words in that turn that prove it. */
  quote?: string;
  /** Only for a task: the id of the person who does it. */
  owner?: string;
  /** Only for a task: a day such as "2026-12-23". */
  due?: string;
  isDone?: boolean;
}

export interface Call {
  title: string;
  /** When it started, as an ISO string. */
  at: string;
  /** How long the recording is, in seconds. */
  seconds: number;
  people: Speaker[];
  turns: Turn[];
}

/** A color for each person: the bar, and the circle with the letters. */
const colors = [
  ["bg-primary", "bg-chosen text-chosen-ink"],
  ["bg-chart-2", "bg-orange-soft text-orange-ink"],
  ["bg-chart-3", "bg-purple-soft text-purple-ink"],
  ["bg-chart-4", "bg-green-soft text-green-ink"],
  ["bg-chart-5", "bg-pink-soft text-pink-ink"],
  ["bg-chart-6", "bg-teal-soft text-teal-ink"],
];
export function colorOf(people: Speaker[], id: string) {
  const [bar, avatar] = colors[Math.max(people.findIndex((person) => person.id === id), 0) % colors.length];
  return { bar, avatar };
}

/** "4:12", or "1:04:12" for a long call. */
export function writeTime(seconds: number) {
  const whole = Math.floor(seconds);
  const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor((whole % 3600) / 60), String(whole % 60).padStart(2, "0")];
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

/** The turn at a time, or the last one before it when nobody speaks. */
export const turnAt = (turns: Turn[], time: number) => turns.findLast(({ from }) => from <= time) ?? turns[0];

export const writeDay = (day: string, locale: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) => new Date(day).toLocaleDateString(locale, { timeZone: "UTC", ...options });

/** The summary as plain text, to paste into an email. */
export function writeSummary(call: Call, summary: string, points: CallPoint[], locale: string) {
  const part = (title: string, kind: CallPoint["kind"], line = ({ text }: CallPoint) => text) => {
    const list = points.filter((point) => point.kind === kind);
    return list.length > 0 && `${title}\n${list.map((point) => `- ${line(point)}`).join("\n")}`;
  };
  return [
    `${call.title}, ${writeDay(call.at, locale, { month: "long", day: "numeric", year: "numeric" })}`,
    summary,
    part("Decisions", "decision"),
    part("Tasks", "task", ({ text, owner, due, isDone }) => {
      const name = call.people.find(({ id }) => id === owner)?.name ?? "Nobody yet";
      return `${text} (${name}${due ? `, until ${writeDay(due, locale)}` : ""}${isDone ? ", done" : ""})`;
    }),
    part("Still open", "question"),
  ]
    .filter(Boolean)
    .join("\n\n");
}
