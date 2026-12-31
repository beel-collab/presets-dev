import type { AiCommandGroup } from "@/components/presets/ai-command";
import type { AiCommandAsk, AiCommandPart, AiCommandTurn } from "@/components/presets/ai-command-talk";

// Stands in for your server. It knows a few questions about the sample invoices.
export const ask: AiCommandAsk = async function* ({ question, signal }) {
  const wanted = question.toLowerCase();
  const { step, turn } = samples.find(({ words }) => words.some((word) => wanted.includes(word))) ?? unknown;
  yield { type: "step", text: step };
  await wait(900, signal);
  for (const source of turn.sources ?? []) yield { type: "source", source };
  const answer = turn.answer ?? "";
  for (let at = 0; at < answer.length; at += 5) {
    yield { type: "text", text: answer.slice(at, at + 5) };
    await wait(16, signal);
  }
  if (turn.action) yield { type: "action", action: turn.action } satisfies AiCommandPart;
};

function wait(time: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// Sample content from here on: the invoices of a small design studio.
const owen = { title: "Invoice 2041 to Owen Adams", site: "Invoices", url: "https://example.com/invoices/2041", text: "Website for the spring menu. $1,840, due on December 12, 2026. Not paid." };
const paid = { title: "Payments from Owen Adams", site: "Payments", url: "https://example.com/payments/owen-adams", text: "October: $1,840, paid after 2 days. November: $1,840, paid after 3 days." };
const month = { title: "Invoices in December", site: "Reports", url: "https://example.com/reports/december", text: "14 invoices, $21,460 in total. 11 are paid, 3 are open." };

export const firstTurn: AiCommandTurn = {
  question: "Has Owen paid? If not, give him until January 8.",
  answer: "**Not yet.** Invoice 2041 for $1,840 was due on December 12 [1]. He paid the two before it within 3 days [2], so this one may have slipped through.",
  sources: [owen, paid],
  action: {
    id: "due-2041",
    title: "Move the due date of invoice 2041",
    changes: [
      { label: "Due", before: "December 12", after: "January 8" },
      { label: "Late fee", before: "$27.60", after: "$0.00" },
    ],
    confirmLabel: "Move the date",
    doneText: "Invoice 2041 is now due on January 8. Owen got an email about it.",
  },
};

const samples: { words: string[]; step: string; turn: AiCommandTurn }[] = [
  { words: ["owen", "paid?", "january"], step: "Looking at Owen's invoices", turn: firstTurn },
  {
    words: ["open", "owe", "late"],
    step: "Reading 14 invoices",
    turn: {
      question: "",
      answer: "**Three invoices are open, $5,120 in total** [1].\n\n- Owen Adams: $1,840, due since December 12\n- Lena Hoff: $2,400, due on December 30\n- Paige Nash: $880, due on January 4",
      sources: [month],
    },
  },
  {
    words: ["december", "month", "earn"],
    step: "Adding up December",
    turn: { question: "", answer: "**$21,460 so far**, from 14 invoices [1]. $16,340 of it is paid. That is $3,200 more than in November.", sources: [month] },
  },
  {
    words: ["delete", "draft"],
    step: "Looking for drafts",
    turn: {
      question: "",
      answer: "There are **6 drafts older than 90 days**. None of them was ever sent.",
      action: { id: "delete-drafts", title: "Delete 6 old drafts", description: "You cannot get them back.", confirmLabel: "Delete 6 drafts", doneText: "6 drafts deleted.", destructive: true },
    },
  },
];
const unknown: { step: string; turn: AiCommandTurn } = { step: "Looking through your invoices", turn: { question: "", answer: "I did not find anything about that. I can only see your invoices and payments, so ask me about those." } };

export const suggestions = ["Who still owes me money?", "How much did I earn this month?"];

const open = () => {};
export const groups: AiCommandGroup[] = [
  {
    title: "Actions",
    items: [
      { id: "new-invoice", title: "Create invoice", shortcut: "c", keywords: "new add bill", icon: <Icon path="M12 5v14M5 12h14" />, onSelect: open },
      { id: "new-client", title: "Add a client", keywords: "new customer", icon: <Icon path="M15 20a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10-3v6m-3-3h6" />, onSelect: open },
      { id: "export", title: "Export for my accountant", keywords: "download csv tax", icon: <Icon path="M12 4v11m-5-5 5 5 5-5M5 20h14" />, onSelect: open },
    ],
  },
  {
    title: "Go to",
    items: [
      { id: "invoices", title: "Invoices", shortcut: "g i", hint: "3 open", icon: <Icon path="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6" />, onSelect: open },
      { id: "clients", title: "Clients", shortcut: "g c", icon: <Icon path="M16 20a6 6 0 0 0-12 0m6-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-8a4 4 0 0 1 0 8m1 3a6 6 0 0 1 3 6" />, onSelect: open },
      { id: "settings", title: "Settings", shortcut: "g s", keywords: "preferences account", icon: <Icon path="M4 7h9m5 0h2M4 17h2m5 0h9M13 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0ZM6 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Z" />, onSelect: open },
    ],
  },
];

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
