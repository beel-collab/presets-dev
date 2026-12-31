export interface TestCheck {
  /** What a right answer does, such as "Says how to make a new key". */
  label: string;
  before: boolean;
  after: boolean;
}

export interface TestAnswer {
  /** Empty when no answer came. */
  text: string;
  /** Why no answer came, in one sentence. */
  problem?: string;
  /** Seconds until the answer was complete. */
  time: number;
  /** What it cost, in dollars. */
  cost: number;
}

/** One question with the answers of both versions. */
export interface TestCase {
  id: string;
  question: string;
  topic: string;
  /** An answer is right when it passes all of them. */
  checks: TestCheck[];
  before: TestAnswer;
  after: TestAnswer;
  /** A person decided about the new answer, against the checks. */
  verdict?: "right" | "wrong";
}

export type Outcome = "broke" | "better" | "wrong" | "right";

/** In the order in which people should look at them. */
export const outcomes: { value: Outcome; label: string }[] = [
  { value: "broke", label: "Broke" },
  { value: "better", label: "Got better" },
  { value: "wrong", label: "Still wrong" },
  { value: "right", label: "Still right" },
];

export const wasRight = ({ checks }: TestCase) => checks.every(({ before }) => before);
/** What the checks say, before a person decides. */
export const checksSay = ({ checks }: TestCase) => checks.every(({ after }) => after);
export const isRight = (one: TestCase) => (one.verdict ? one.verdict === "right" : checksSay(one));

export function outcomeOf(one: TestCase): Outcome {
  const [before, after] = [wasRight(one), isRight(one)];
  return before === after ? (after ? "right" : "wrong") : after ? "better" : "broke";
}

/** The one in the middle, so a single slow answer does not change it. */
function median(numbers: number[]) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[half] : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}

export function sumUp(cases: TestCase[]) {
  const side = (key: "before" | "after", right: (one: TestCase) => boolean) => ({
    right: cases.filter(right).length,
    time: median(cases.map((one) => one[key].time)),
    /** For 1,000 answers like these. */
    cost: cases.length ? (cases.reduce((sum, one) => sum + one[key].cost, 0) / cases.length) * 1000 : 0,
  });
  return { total: cases.length, before: side("before", wasRight), after: side("after", isRight) };
}

export type TestSums = ReturnType<typeof sumUp>;
