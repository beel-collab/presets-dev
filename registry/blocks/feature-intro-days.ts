export interface Person {
  id: string;
  name: string;
}

export interface Plan {
  /** For each person, the days they can. */
  can: Record<string, boolean[]>;
  /** People who have not answered yet. */
  open: string[];
  /** People who have to be there. */
  must: string[];
  /** The day that is planned, by its place in the week. */
  planned?: number;
}

/** One press in the picture. The hand goes to `target` first. */
export type Press = { day: [person: string, day: number] } | { must: string } | { plan: true };

export interface Point {
  title: string;
  text: string;
  /** How the picture looks before the hand comes. */
  start: Plan;
  presses: Press[];
}

/** Who looks for a day, and which days there are. */
export interface Group {
  /** What the day is for, such as "Design review". */
  title: string;
  people: Person[];
  month: string;
  days: { short: string; name: string; date: number }[];
}

/** What one press changes. People and the hand use the same rules. */
export function press(group: Group, plan: Plan, what: Press): Plan {
  if ("plan" in what) return { ...plan, planned: plan.planned === undefined ? bestDay(group, plan) : undefined };
  // The plan was made with other answers, so it no longer counts.
  const next = { ...plan, planned: undefined };
  if ("must" in what) return { ...next, must: plan.must.includes(what.must) ? plan.must.filter((id) => id !== what.must) : [...plan.must, what.must] };
  const [person, day] = what.day;
  return { ...next, open: plan.open.filter((id) => id !== person), can: { ...plan.can, [person]: plan.can[person].map((can, index) => (index === day ? !can : can)) } };
}

/** How the picture looks when the hand is done. */
export function after(group: Group, { start, presses }: Pick<Point, "start" | "presses">) {
  return presses.reduce((plan, what) => press(group, plan, what), start);
}

export const countOn = ({ people }: Group, plan: Plan, day: number) => people.filter(({ id }) => plan.can[id][day]).length;

/** The day most people can, of those that suit everyone who has to be there. Undefined when there is none. */
export function bestDay(group: Group, plan: Plan) {
  let best: number | undefined;
  group.days.forEach((_, day) => {
    if (countOn(group, plan, day) === 0 || !plan.must.every((id) => plan.can[id][day])) return;
    if (best === undefined || countOn(group, plan, day) > countOn(group, plan, best)) best = day;
  });
  return best;
}

const names = (list: Person[]) => new Intl.ListFormat("en-US").format(list.map(({ name }) => name.split(" ")[0]));

/** What the picture means, in one or two sentences. */
export function summary(group: Group, plan: Plan) {
  const { people, days, month } = group;
  const day = plan.planned ?? bestDay(group, plan);
  if (day === undefined) return plan.must.length > 0 ? "No day suits everyone who has to be there." : "Nobody can come yet.";
  const { name, date } = days[day];
  const coming = people.filter(({ id }) => plan.can[id][day]);
  const others = people.filter(({ id }) => !plan.can[id][day]);
  if (plan.planned !== undefined) {
    return `Planned for ${name}, ${month} ${date}. ${coming.length === people.length ? "Everyone is" : `${names(coming)} ${coming.length === 1 ? "is" : "are"}`} invited${others.length > 0 ? `, and ${names(others)} ${others.length === 1 ? "knows" : "know"} about it` : ""}.`;
  }
  const waiting = others.filter(({ id }) => plan.open.includes(id));
  const cannot = others.filter(({ id }) => !plan.open.includes(id));
  return [
    `${name} suits ${coming.length === people.length ? "everyone" : `${coming.length} of ${people.length}`}.`,
    cannot.length > 0 && `${names(cannot)} cannot come.`,
    waiting.length > 0 && `${names(waiting)} ${waiting.length === 1 ? "has" : "have"} not answered yet.`,
  ]
    .filter(Boolean)
    .join(" ");
}
