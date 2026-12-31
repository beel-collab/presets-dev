import { type KnowledgeServer, type KnowledgeSource, type Passage, ReadError, rootOf, wordsOf } from "@/components/presets/knowledge-base-parts";

// Sample content: the assistant that answers the customers of a platform for software teams.
const texts: Record<string, string[]> = {
  logs: [
    "Logs are kept for 7 days on the Free plan and for 30 days on the Team plan. Older ones are deleted.",
    "You can search logs by project, by time and by words. A search looks at one day at a time.",
    "To keep logs longer, send them to your own storage. It costs $0.10 for each gigabyte.",
  ],
  security: [
    "All data is encrypted, on the disk and on its way. Backups are made every 6 hours.",
    "An admin can ask everyone in the team to use a second step at sign-in.",
    "API keys are shown only once. A lost key cannot be read again, so make a new one.",
    "When someone leaves, remove them under Members. Their access ends at once, on every device.",
  ],
  deployments: [
    "To go back to an older version, open Deployments and press Make live. It takes a few seconds, because nothing is built again.",
    "A failed deployment does not touch your live site. The version from before stays online.",
  ],
  hours: ["Support answers from Monday to Friday, 8 AM to 6 PM. On the Business plan, someone is there at night and on weekends too. Most answers take less than two hours."],
  billing: [
    "You can change your plan on any day. You pay only for the days that are left in the month.",
    "If a card is declined, we try again after 1, 3 and 5 days. Your projects stay online for 14 days.",
    "Invoices are under Billing, as PDF files. You can add an email for your accounting team.",
  ],
};
/** What the page about logs says now, and what is in the locked file. */
const newLogs = ["Logs are kept for 14 days on the Free plan and for 90 days on the Team plan. Older ones are deleted.", ...texts.logs.slice(1)];
const prices = ["An extra seat costs $20 a month on the Team plan. Viewers are free.", "Build minutes cost $0.01 each, after the first 6,000 in a month."];

export const sources: KnowledgeSource[] = [
  { id: "logs", kind: "page", name: "Logs and storage", url: "https://presets.example/docs/logs", state: "outdated", problem: "The page changed on December 21, after it was read.", passages: texts.logs.length, readAt: "2026-12-02" },
  { id: "prices", kind: "file", name: "Price list 2027.pdf", size: 412_000, state: "failed", problem: "It is locked with a password.", needs: "password", passages: 0 },
  { id: "security", kind: "file", name: "Security answers.pdf", size: 1_240_000, state: "ready", passages: texts.security.length, readAt: "2026-12-18" },
  { id: "deployments", kind: "page", name: "Deployments", url: "https://presets.example/docs/deployments", state: "ready", passages: texts.deployments.length, readAt: "2026-12-18" },
  { id: "hours", kind: "note", name: "Support hours", text: `Support hours\n${texts.hours[0]}`, state: "ready", passages: 1, readAt: "2026-11-30" },
  { id: "billing", kind: "file", name: "Billing answers.docx", size: 86_000, state: "ready", passages: texts.billing.length, readAt: "2026-11-27" },
];

export const questions = ["How long are logs kept?", "What does an extra seat cost?", "What if a deployment failed?", "Can we host it ourselves?"];

/** Finds passages by their words. Your own server will look for the meaning, and find more. */
function find(question: string, all: Record<string, string[]>): Passage[] {
  const passages = Object.entries(all).flatMap(([source, list]) => list.map((text, index) => ({ id: `${source}-${index}-${text.length}`, source, text, roots: new Set((text.match(/[\p{L}\p{N}]+/gu) ?? []).map(rootOf)) })));
  // A word that is everywhere, such as "costs", says less than a rare one.
  const words = [...wordsOf(question)].map((word) => ({ word, weight: 1 / (1 + passages.filter(({ roots }) => roots.has(word)).length) }));
  const most = words.reduce((sum, { weight }) => sum + weight, 0);
  return passages
    .map(({ roots, ...passage }) => ({ passage, fit: words.reduce((sum, { word, weight }) => sum + (roots.has(word) ? weight : 0), 0) / most }))
    .filter(({ fit }) => fit > 0.3)
    .sort((a, b) => b.fit - a.fit)
    .slice(0, 3)
    .map(({ passage }) => passage);
}

/** Shown when the page opens, so people see what a test looks like. */
export const test = { question: questions[0], passages: find(questions[0], texts) };

function wait(time: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// Stands in for your server. It really reads notes and text files, and really searches in them.
export function createServer(): KnowledgeServer {
  const known = { ...texts };
  const removed: typeof known = {};
  return {
    async read(source, { file, password, signal, onProgress }) {
      for (let step = 1; step <= 5; step++) {
        await wait(source.kind === "note" ? 90 : 260, signal);
        onProgress(step / 5);
      }
      if (source.kind === "note") known[source.id] = [source.text ?? ""];
      else if (source.id === "logs") known.logs = newLogs;
      else if (source.id === "prices" && !file) {
        if (!password) throw new ReadError("It is locked with a password.", "password");
        known.prices = prices;
      } else if (file) {
        if (!/\.(txt|md|csv)$/i.test(file.name)) throw new ReadError("This demo reads only text files. Your own server can read the others.");
        const parts = (await file.text()).split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
        if (parts.length === 0) throw new ReadError("There is no text in it.");
        known[source.id] = parts;
      } else if (!known[source.id]) known[source.id] = [`This demo does not open ${source.url}. Your own server will read the page here.`];
      return { passages: known[source.id].length };
    },
    async remove({ id }) {
      if (known[id]) removed[id] = known[id];
      delete known[id];
    },
    async restore({ id }) {
      if (removed[id]) known[id] = removed[id];
      delete removed[id];
    },
    async search(question, signal) {
      await wait(500, signal);
      return find(question, known);
    },
  };
}
