/** Something you counted, such as the messages of one hour, and what belongs to them, such as the minutes people waited. */
export interface InsightRow {
  /** What the row can be split by, such as { day: "Mon", hour: "9 am" }. Days such as "2026-11-30" are written in the language of the page. */
  by: Record<string, string>;
  count: number;
  amount: number;
}

/** One question about the rows. The AI writes the words and picks what to compare. The numbers are always worked out here. */
export interface InsightView {
  id: string;
  question: string;
  /** What the bars show, such as "Minutes until the first answer, by day". */
  chart: string;
  /** What the bars are split by: one of the names in `by` of the rows. */
  by: string;
  /** Uses only some rows, such as { day: "Mon" }. */
  only?: Record<string, string>;
  /** "average" is amount divided by count. "count" adds up the count. */
  value: "average" | "count";
  /**
   * highest and lowest: one bar against the others. Fills {bar}, {value}, {rest} and {times}.
   * stretch: the fewest bars in a row that hold half of everything. Fills {from}, {to} and {share}.
   * above: how many bars are above the average of the rows that `only` leaves out. Fills {count}, {total} and {rest}.
   */
  finding: "highest" | "lowest" | "stretch" | "above";
  /** The sentence, with places such as {value} for the numbers. */
  text: string;
  /** The sentence for when the numbers do not show it, or do not show it any more. */
  otherwise: string;
  /** What the line in the chart is, such as "Other days". */
  restName?: string;
  /** Longer names for the sentence, such as { Mon: "Monday" }. */
  names?: Record<string, string>;
  /** The ids of the views that explain this one. Each is shown with its own sentence and a small chart, and the numbers decide if it is a reason or not. */
  why?: string[];
}

export interface LeftOut {
  by: string;
  value: string;
}

export interface InsightUnits {
  count: string;
  amount: string;
}

export interface Bar {
  id: string;
  label: string;
  name: string;
  count: number;
  amount: number;
  value: number;
  isOut: boolean;
  isFound: boolean;
}

/** A number in the sentence. It belongs to the bars that were found, to the others, or to both. */
export interface Slot {
  text: string;
  about: "found" | "rest" | "both";
}

export interface Step {
  slots: string[];
  name: string;
  sum: string;
  result: string;
}

export interface Reading {
  bars: Bar[];
  slots: Record<string, Slot>;
  steps: Step[];
  /** Where the line in the chart is. */
  line?: number;
  /** The part of everything that is inside the found bars. */
  share?: string;
  template: string;
  /** The numbers show what the view says. Otherwise the other sentence is written. */
  isShown: boolean;
  /** Too little is left to say anything. */
  isThin: boolean;
}

/** Below this, two numbers are too close to call one of them higher. */
const clearly = 1.2;

export const isSame = (one: LeftOut, other: LeftOut) => one.by === other.by && one.value === other.value;

export function writeLabel(value: string, locale: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return value;
  return new Date(`${value}T00:00:00Z`).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
}

export const addUp = (rows: { count: number; amount: number }[]) =>
  rows.reduce((sum, { count, amount }) => ({ count: sum.count + count, amount: sum.amount + amount }), { count: 0, amount: 0 });

/** Works out the bars, every number of the sentence and how each one was found, all from the same rows. */
export function readView(view: InsightView, rows: InsightRow[], leftOut: LeftOut[], units: InsightUnits, locale: string): Reading {
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const fine = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  const isAverage = view.value === "average";
  const measure = ({ count, amount }: { count: number; amount: number }) => (isAverage ? (count ? amount / count : 0) : count);
  const sumOf = ({ count, amount }: { count: number; amount: number }) => `${whole.format(amount)} ${units.amount} ÷ ${whole.format(count)} ${units.count}`;

  const isInside = (row: InsightRow) => Object.entries(view.only ?? {}).every(([by, value]) => row.by[by] === value);
  const isOut = (row: InsightRow, out: LeftOut) => row.by[out.by] === out.value;
  const kept = rows.filter((row) => !leftOut.some((out) => isOut(row, out)));

  // A bar that is left out keeps its place and its size, so people see what they took away.
  const groups = new Map<string, InsightRow[]>();
  for (const row of rows) {
    if (!isInside(row) || leftOut.some((out) => out.by !== view.by && isOut(row, out))) continue;
    const id = row.by[view.by];
    if (id !== undefined) groups.set(id, [...(groups.get(id) ?? []), row]);
  }
  const bars: Bar[] = [...groups].map(([id, group]) => {
    const sums = addUp(group);
    const label = writeLabel(id, locale);
    return { id, label, name: view.names?.[id] ?? label, ...sums, value: measure(sums), isOut: leftOut.some((out) => out.by === view.by && out.value === id), isFound: false };
  });
  const inside = bars.filter((bar) => !bar.isOut && (bar.count > 0 || !isAverage));
  const thin: Reading = { bars, slots: {}, steps: [], template: "", isShown: false, isThin: true };

  if (view.finding === "stretch") {
    const total = inside.reduce((sum, { value }) => sum + value, 0);
    if (inside.length < 3 || total === 0) return thin;
    let best = { from: 0, to: bars.length - 1, sum: total };
    for (let from = 0; from < bars.length; from++) {
      let sum = 0;
      for (let to = from; to < bars.length; to++) {
        if (!bars[to].isOut) sum += bars[to].value;
        const isShorter = to - from < best.to - best.from || (to - from === best.to - best.from && sum > best.sum);
        if (sum * 2 >= total && isShorter) best = { from, to, sum };
      }
    }
    bars.forEach((bar, index) => (bar.isFound = !bar.isOut && index >= best.from && index <= best.to));
    const share = percent.format(best.sum / total);
    const isShown = (best.to - best.from + 1) * 2 <= bars.length;
    const [from, to] = [bars[best.from].name, bars[best.to].name];
    return {
      bars,
      share,
      isThin: false,
      isShown,
      template: isShown ? view.text : view.otherwise,
      slots: { from: { text: from, about: "found" }, to: { text: to, about: "found" }, share: { text: share, about: "found" } },
      steps: [
        { slots: ["from", "to"], name: "The fewest bars in a row with at least half", sum: from === to ? from : `${from} to ${to}`, result: `${whole.format(best.to - best.from + 1)} of ${whole.format(bars.length)}` },
        { slots: ["share"], name: "Their part of everything", sum: `${whole.format(best.sum)} of ${whole.format(total)} ${isAverage ? units.amount : units.count}`, result: share },
      ],
    };
  }

  if (view.finding === "above") {
    const others = addUp(kept.filter((row) => !view.only || !isInside(row)));
    const line = measure(others);
    if (inside.length < 2 || others.count === 0) return thin;
    for (const bar of inside) bar.isFound = bar.value > line;
    const found = inside.filter((bar) => bar.isFound);
    const [count, total] = [whole.format(found.length), whole.format(inside.length)];
    const below = inside.filter((bar) => !bar.isFound).map(({ name }) => name);
    const rest = whole.format(line);
    const isShown = found.length * 4 >= inside.length * 3;
    return {
      bars,
      line,
      isThin: false,
      isShown,
      template: isShown ? view.text : view.otherwise,
      slots: { count: { text: count, about: "found" }, total: { text: total, about: "both" }, rest: { text: rest, about: "rest" } },
      steps: [
        { slots: ["rest"], name: view.restName ?? "The others", sum: sumOf(others), result: fine.format(line) },
        { slots: ["count", "total"], name: `Bars above ${fine.format(line)}`, sum: below.length ? `All but ${new Intl.ListFormat(locale).format(below)}` : "All of them", result: `${count} of ${total}` },
      ],
    };
  }

  if (inside.length < 2) return thin;
  const isHigh = view.finding === "highest";
  const top = inside.reduce((best, bar) => ((isHigh ? bar.value > best.value : bar.value < best.value) ? bar : best));
  top.isFound = true;
  const others = inside.filter((bar) => bar !== top);
  const sums = addUp(others);
  const rest = isAverage ? measure(sums) : sums.count / others.length;
  const [large, small] = isHigh ? [top.value, rest] : [rest, top.value];
  const [value, restText] = [whole.format(top.value), whole.format(rest)];
  const isShown = large >= small * clearly;
  const times = small > 0 ? fine.format(large / small) : "many";
  return {
    bars,
    line: rest,
    isThin: false,
    isShown,
    template: isShown ? view.text : view.otherwise,
    slots: {
      bar: { text: top.name, about: "found" },
      value: { text: value, about: "found" },
      rest: { text: restText, about: "rest" },
      times: { text: times, about: "both" },
    },
    steps: [
      { slots: ["value"], name: top.name, sum: isAverage ? sumOf(top) : `All ${units.count}`, result: isAverage ? fine.format(top.value) : value },
      { slots: ["rest"], name: view.restName ?? "The others", sum: isAverage ? sumOf(sums) : `${whole.format(sums.count)} ${units.count} ÷ ${others.length}`, result: isAverage ? fine.format(rest) : restText },
      ...(small > 0 ? [{ slots: ["times"], name: "How many times as much", sum: `${isAverage ? fine.format(large) : whole.format(large)} ÷ ${isAverage ? fine.format(small) : whole.format(small)}`, result: times }] : []),
    ],
  };
}

/** Cuts the sentence into words and numbers. */
export const splitText = (template: string) => template.split(/\{(\w+)\}/).map((text, index) => ({ text, isSlot: index % 2 === 1 }));

export const writeSentence = ({ template, slots }: Reading) =>
  splitText(template)
    .map(({ text, isSlot }) => (isSlot ? (slots[text]?.text ?? "") : text))
    .join("");
