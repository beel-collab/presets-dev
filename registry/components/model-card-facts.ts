export interface ModelFacts {
  id: string;
  name: string;
  /** Who makes it. */
  maker?: string;
  /** What it is good at, in one sentence. */
  goodAt: string;
  /** What it can do, in one or two words each, such as "Reads pictures". */
  can?: string[];
  /** What a million tokens cost, to read and to write. */
  price?: { read: number; write: number };
  /** How many tokens it writes in a second. */
  speed?: number;
  /** How many tokens it can keep in mind at once. */
  memory?: number;
  /** How many tasks of a test it solved. Models are compared by the name of the test. */
  results?: TestResult[];
}

export interface TestResult {
  name: string;
  /** What was tested, in a few words. */
  hint?: string;
  solved: number;
  of: number;
}

/** What people send in one message, in tokens. */
export interface ModelUsage {
  read: number;
  write: number;
  /** Messages in a month at the start, and the most people can choose. */
  messages?: number;
  most?: number;
}

export function costOf({ price }: ModelFacts, { read, write }: ModelUsage, messages: number) {
  return price && (messages * (read * price.read + write * price.write)) / 1_000_000;
}

/** "3 times", "2.5 times", or nothing when the two are close to each other. */
function times(ratio: number, locale: string) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: ratio < 3 ? 1 : 0 }).format(ratio);
}

/** Below this, two numbers feel the same. */
const same = 1.1;

/** One sentence that says how a model differs from another one. The good news comes first. */
export function compareModels(model: ModelFacts, other: ModelFacts, locale = "en-US") {
  const good: string[] = [];
  const bad: string[] = [];
  const percent = (share: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(share);

  if (model.price && other.price && Math.min(model.price.read, model.price.write, other.price.read, other.price.write) > 0) {
    const read = other.price.read / model.price.read;
    const write = other.price.write / model.price.write;
    // The middle of the two, so it holds for long questions and for long answers.
    const less = Math.sqrt(read * write);
    if (read > 1 && write < 1) bad.push("costs less to read, but more to write");
    else if (read < 1 && write > 1) bad.push("costs more to read, but less to write");
    else if (less >= 1.95) good.push(`costs ${times(less, locale)} times less`);
    else if (less >= same) good.push(`costs ${percent(1 - 1 / less)} less`);
    else if (1 / less >= 1.95) bad.push(`costs ${times(1 / less, locale)} times as much`);
    else if (1 / less >= same) bad.push(`costs ${percent(1 / less - 1)} more`);
  }
  if (model.speed && other.speed) {
    const faster = model.speed / other.speed;
    if (faster >= 1.95) good.push(`answers ${times(faster, locale)} times as fast`);
    else if (faster >= same) good.push(`answers ${percent(faster - 1)} faster`);
    else if (1 / faster >= 1.95) bad.push(`takes ${times(1 / faster, locale)} times as long to answer`);
    else if (1 / faster >= same) bad.push("is a little slower");
  }
  if (model.memory && other.memory) {
    const more = model.memory / other.memory;
    if (more >= 1.95) good.push(`keeps ${times(more, locale)} times as much in mind`);
    else if (more >= same) good.push("keeps a little more in mind");
    else if (1 / more >= same) bad.push("keeps less in mind");
  }

  const list = (parts: string[]) => new Intl.ListFormat("en-US").format(parts);
  const words = [good, bad].filter(({ length }) => length).map(list).join(", but ");
  return words ? `It ${words}.` : "It is about the same in price, speed and memory.";
}

/** Half a second, three seconds, two minutes: how long a page of text takes. A page has about 650 tokens. */
export function pageTime(speed: number, locale: string) {
  const seconds = 650 / speed;
  const unit = seconds < 90 ? "second" : "minute";
  const value = unit === "second" ? seconds : seconds / 60;
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long", maximumFractionDigits: value < 3 ? 1 : 0 }).format(value);
}

/** Pages of a book that fit in this many tokens. */
export function pagesOf(tokens: number, locale: string) {
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 }).format(tokens / 650);
}
