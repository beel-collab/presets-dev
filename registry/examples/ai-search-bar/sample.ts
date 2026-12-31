import type { AiSearchBarResult } from "@/components/presets/ai-search-bar";

// Sample content: the docs of an API.
const pages = [
  { id: "twice", title: "When a webhook arrives twice", section: "Webhooks", also: "duplicate double repeat event" },
  { id: "retries", title: "How often we try a webhook again", section: "Webhooks", also: "retry failed repeat twice" },
  { id: "sign", title: "Check who sent a webhook", section: "Webhooks", also: "signature secret safe" },
  { id: "events", title: "All events", section: "Webhooks", also: "webhook list types" },
  { id: "limits", title: "Limits for each plan", section: "API", also: "rate requests minute 429" },
  { id: "slow-down", title: "What to do after error 429", section: "API", also: "rate limit retry wait" },
  { id: "keys", title: "Make and replace a key", section: "API", also: "secret token rotate" },
];

const answers = [
  {
    fits: /webhook|twice|duplicate/i,
    sources: ["twice", "retries", "sign"],
    text: "Every event has an id. Save it, and leave out an event whose id you already know [1]. We send an event again when your server does not answer within **10 seconds**, up to 5 times in one day [2]. Check the signature first, so only our events count [3].",
  },
  {
    fits: /rate|limit|429|requests/i,
    sources: ["limits", "slow-down"],
    text: "One key can send **100 requests a minute**, or 500 on the Team plan [1]. After that you get the error 429. The answer says how many seconds to wait before you try again [2].",
  },
];

export function findPages(query: string): AiSearchBarResult[] {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  return pages.filter(({ title, also }) => words.some((word) => ` ${title} ${also}`.toLowerCase().includes(` ${word}`))).map(({ id, title, section }) => ({ id, title, section, href: `#${id}` }));
}

export const findAnswer = (query: string) => answers.find(({ fits }) => fits.test(query));
