export interface CostModel {
  id: string;
  name: string;
  /** What it is good at, in a few words. */
  goodAt?: string;
  /** What a million tokens cost: to read, to write, and to read what it knew from the last time. */
  price: { read: number; write: number; cached?: number };
}

/** How a feature is used. The words are those of one message. */
export interface CostUse {
  /** People who use it on one day. */
  people: number;
  /** Messages one person sends on that day. */
  messages: number;
  /** Words the AI reads again with every message: your instructions, files and examples. */
  reads: number;
  /** Words people write in a message. */
  question: number;
  /** Words the AI writes back. */
  answer: number;
}

export interface Cost {
  reads: number;
  question: number;
  answer: number;
  total: number;
}

/** What a model costs in a month of `days` days. A word is about 1.35 tokens in English. */
export function getMonthlyCost({ price }: CostModel, use: CostUse, reuse: boolean, days = 30, tokensPerWord = 1.35): Cost {
  const millions = (words: number) => (use.people * use.messages * days * words * tokensPerWord) / 1_000_000;
  const reads = millions(use.reads) * (reuse ? (price.cached ?? price.read) : price.read);
  const question = millions(use.question) * price.read;
  const answer = millions(use.answer) * price.write;
  return { reads, question, answer, total: reads + question + answer };
}

/** Rounds the parts to whole numbers that add up to the rounded total. The ones that lose the most are rounded up. */
export function roundTo(total: number, parts: number[]): number[] {
  const whole = parts.map(Math.floor);
  const missing = Math.round(total) - whole.reduce((sum, part) => sum + part, 0);
  const upFirst = parts.map((part, index) => ({ index, rest: part - whole[index] })).sort((a, b) => b.rest - a.rest);
  for (const { index } of upFirst.slice(0, Math.max(missing, 0))) whole[index] += 1;
  return whole;
}
