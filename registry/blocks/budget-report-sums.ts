export interface BudgetLine {
  name: string;
  /** One whole amount for each month of the plan. */
  planned: number[];
  /** One whole amount for each month that is over. */
  spent: number[];
  /** Set it when a high month says nothing about the next ones, such as a repair. */
  once?: boolean;
  /** Why it is not as planned. */
  note?: string;
}

export interface BudgetArea {
  name: string;
  lines: BudgetLine[];
}

/** What to expect of the months to come: they cost what was planned, or they are as far off as the last three months were. */
export type Rest = "planned" | "lately";

export interface Sums {
  planned: number;
  spent: number;
  /** What the months to come will cost. */
  toCome: number;
  /** Where it ends: spent and still to come. */
  end: number;
  /** How far the end is over the plan. Below zero when money is left. */
  off: number;
}

export const add = (amounts: number[]) => amounts.reduce((sum, amount) => sum + amount, 0);

/** How many months are over. All lines count the same months, so a line without costs needs zeros. */
export const monthsDone = (areas: BudgetArea[]) => Math.max(0, ...areas.flatMap(({ lines }) => lines.map(({ spent }) => spent.length)));

export function sumLine({ planned, spent, once }: BudgetLine, done: number, rest: Rest): Sums {
  const left = add(planned.slice(done));
  const lately = add(planned.slice(Math.max(done - 3, 0), done));
  // Without a plan for the last months there is nothing to compare, so the rest stays as planned.
  const pace = rest === "lately" && !once && lately > 0 ? add(spent.slice(Math.max(done - 3, 0), done)) / lately : 1;
  const all = { planned: add(planned), spent: add(spent), toCome: Math.round(left * pace) };
  const end = all.spent + all.toCome;
  return { ...all, end, off: end - all.planned };
}

/** One month of a line. For a month to come, the end is what it will probably cost. */
export function sumMonth(line: BudgetLine, month: number, done: number, rest: Rest): Sums {
  const planned = line.planned[month] ?? 0;
  const whole = sumLine(line, done, rest);
  const left = add(line.planned.slice(done));
  const spent = line.spent[month] ?? 0;
  const toCome = month < done || left === 0 ? 0 : Math.round((whole.toCome * planned) / left);
  return { planned, spent, toCome, end: spent + toCome, off: spent + toCome - planned };
}

export function addUp(list: Sums[]): Sums {
  const of = (name: keyof Sums) => add(list.map((sums) => sums[name]));
  return { planned: of("planned"), spent: of("spent"), toCome: of("toCome"), end: of("end"), off: of("off") };
}
