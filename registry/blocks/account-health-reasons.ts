export interface Account {
  id: string;
  name: string;
  /** Who you talk to. */
  contact: { name: string; job?: string };
  /** What they pay each month. */
  monthly: number;
  /** The day the contract ends or goes on, such as "2027-01-15". */
  renews: string;
  /** How much they used in each week, oldest first. Twelve weeks or more work best. */
  use: number[];
  /** The last day somebody talked to them. */
  lastTalk: string;
  /** A problem that is not solved yet. */
  problem?: { text: string; since: string };
  /** The day an invoice should have been paid. */
  unpaidSince?: string;
  /** Who chose you, and does not work there anymore. */
  left?: { name: string; date: string };
}

export interface Reason {
  id: string;
  /** Three is enough on its own to call somebody today. */
  weight: 1 | 2 | 3;
  text: string;
  /** What to do about it, and a first version of the message. */
  step: string;
  message: string;
}

export interface Helpers {
  today: string;
  percent: (share: number) => string;
  count: (number: number) => string;
  day: (date: string) => string;
}

export type Level = "leaving" | "watch" | "fine";

const average = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0) / (numbers.length || 1);
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** The last four weeks next to the weeks before. It is below zero when they use less. */
export function useChange({ use }: Account) {
  const before = average(use.slice(0, -4));
  return use.length >= 8 && before > 0 ? average(use.slice(-4)) / before - 1 : 0;
}

// The rules of this block. Change them to what you know about your customers. Each one looks at an account and gives a reason, or nothing.
const rules: ((account: Account, helpers: Helpers) => Reason | false | undefined)[] = [
  (account, { percent, count }) => {
    const change = useChange(account);
    return (
      change <= -0.2 && {
        id: "use",
        weight: change <= -0.4 ? 3 : 2,
        text: `Used ${percent(-change)} less than in the ${count(account.use.length - 4)} weeks before`,
        step: `Ask ${account.contact.name} what changed`,
        message: "We saw that you use less than a few weeks ago. Did something change, or is something not right? I would like to help.",
      }
    );
  },
  ({ left, contact }, { day }) =>
    left && {
      id: "left",
      weight: 2,
      text: `${left.name}, who chose us, left on ${day(left.date)}`,
      step: `Introduce yourself to ${contact.name}`,
      message: `I looked after your account together with ${left.name} until now. I would like to say hello and hear what your team needs.`,
    },
  ({ problem }, { today, count }) => {
    if (!problem) return;
    const days = daysBetween(problem.since, today);
    return {
      id: "problem",
      weight: days >= 7 ? 2 : 1,
      text: `${problem.text}, open for ${count(days)} ${days === 1 ? "day" : "days"}`,
      step: "Solve the open problem and say when",
      message: "I am sorry that this takes so long. I will look after it myself and tell you when it is solved.",
    };
  },
  ({ unpaidSince }, { today, count }) => {
    const days = unpaidSince ? daysBetween(unpaidSince, today) : 0;
    return (
      days > 0 && {
        id: "unpaid",
        weight: days >= 14 ? 2 : 1,
        text: `The last invoice is ${count(days)} ${days === 1 ? "day" : "days"} late`,
        step: "Ask about the invoice",
        message: "Your last invoice is still open. Did it reach the right person? I can send it again, or we find another day to pay.",
      }
    );
  },
  ({ lastTalk }, { today, count }) => {
    const days = daysBetween(lastTalk, today);
    return (
      days >= 60 && {
        id: "quiet",
        weight: 1,
        text: `Nobody has talked to them for ${count(days)} days`,
        step: "Say hello",
        message: "We have not talked for a while. Is everything fine? If you have ten minutes, I would like to hear how it goes.",
      }
    );
  },
];

/** Why somebody may leave, the strongest reason first, and how urgent it is. */
export function judgeAccount(account: Account, helpers: Helpers): { level: Level; reasons: Reason[]; weight: number } {
  const reasons = rules.flatMap((rule) => rule(account, helpers) || []).sort((a, b) => b.weight - a.weight);
  const days = daysBetween(helpers.today, account.renews);
  // A contract that ends soon is no reason to leave. It only leaves less time for the others.
  const isSoon = days >= 0 && days <= 30 && reasons.length > 0;
  const weight = reasons.reduce((sum, reason) => sum + reason.weight, 0) + Number(isSoon);
  return { reasons, weight, level: weight >= 4 ? "leaving" : weight >= 2 ? "watch" : "fine" };
}
