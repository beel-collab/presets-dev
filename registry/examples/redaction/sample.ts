import type { PrivatePart, SafeText } from "@/components/presets/redaction-text";

/** Stands in for your server, which finds the parts and talks to the AI. */
export async function answerTo({ originals }: SafeText) {
  await new Promise((done) => setTimeout(done, 1400));
  // The AI only knows the labels, so it writes them into its answer.
  const say = (words: string) => Object.keys(originals).find((label) => originals[label] === words) ?? words;
  return `Dear ${say("Julia Brandt")},\n\nThank you for your message. The calls fail because the old key ended on ${say("3 December")}. We will send a link for a new one to ${say("julia@lumenlabs.example")} today. ${say("David Stern")} can also open it.\n\nWe are sorry for the trouble.`;
}

// Sample content from here on.
export const letter = `Write a kind reply to this customer.

Hello, my name is Julia Brandt. Owen Adams looked at our account on 3 December, and since then all our calls fail. The key is demo-7Q2M-0457.

Please write to julia@lumenlabs.example or call +1 555 0134. My colleague David Stern can also help you.

Thank you, Julia Brandt`;

const found: [words: string, kind: string, more?: Partial<PrivatePart>][] = [
  ["Julia Brandt", "Name"],
  ["Owen Adams", "Name"],
  ["David Stern", "Name"],
  ["3 December", "Date", { hidden: false }],
  ["demo-7Q2M-0457", "API key", { always: true }],
  ["julia@lumenlabs.example", "Email"],
  ["+1 555 0134", "Phone"],
];

export const parts: PrivatePart[] = found.flatMap(([words, kind, more]) => [...letter.matchAll(new RegExp(words.replace("+", "\\+"), "g"))].map(({ index }) => ({ from: index, to: index + words.length, kind, ...more })));
