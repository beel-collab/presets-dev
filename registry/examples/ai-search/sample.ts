import type { SearchResult, SearchWithAnswer } from "@/components/presets/ai-search-results";

// Stands in for your server. It knows five questions, and finds words in the sample pages.
export const searchWithAnswer: SearchWithAnswer = async function* ({ query, signal }) {
  const wanted = query.toLowerCase();
  const known = samples.find(({ words }) => words.some((word) => wanted.includes(word)));
  await wait(450, signal);
  yield { type: "results", results: known?.results ?? pages.filter(({ title, text }) => `${title} ${text}`.toLowerCase().includes(wanted)) };
  if (!known) return;
  await wait(700, signal);
  for (const id of known.sources) yield { type: "source", id };
  for (let at = 0; at < known.answer.length; at += 5) {
    yield { type: "text", text: known.answer.slice(at, at + 5) };
    await wait(16, signal);
  }
  yield { type: "more", questions: known.more };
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

// Sample content from here on: the documentation of a platform for software teams.
const page = (id: string, title: string, site: string, text: string): SearchResult => ({ id, title, url: `https://presets.example/docs/${id}`, site, text });

const rotate = page("rotate-keys", "Replace an API key", "API keys", "Two keys can be active at the same time. Make a new key, move your apps to it, and then turn the old one off.");
const usage = page("key-usage", "See where a key is used", "API keys", "Every key shows its last call, with the time and the address it came from. A key with no calls for 24 hours is safe to turn off.");
const secrets = page("secrets", "Keep keys out of your code", "Deployments", "Store the API key as a secret in your project. A new value is used from the next deployment on.");
const leaked = page("leaked-keys", "A key got into a public place", "Security", "Turn the API key off at once. Calls with it stop within a minute. We also email you when we find one of your keys on GitHub.");
const roles = page("roles", "Who can make API keys", "Team", "Owners and admins can make and turn off API keys. Developers can see their names, but not the keys.");
const limits = page("rate-limits", "Rate limits", "API", "A project can make 600 calls a minute. Over the limit, the API answers with 429 and says in the Retry-After header how long to wait.");
const retries = page("retries", "Try a call again", "API", "Wait 1 second, then 2, then 4. Send the same Idempotency-Key each time, so nothing is done twice.");
const batch = page("batch", "Send many calls in one", "API", "One batch holds up to 1,000 calls and counts as one toward the rate limit. The results are ready within an hour.");
const signature = page("webhook-signature", "Check that a webhook is from us", "Webhooks", "Each webhook has a signature in its header. Compare it with your own, made from the raw text and your webhook secret.");
const webhookRetries = page("webhook-retries", "When your server does not answer", "Webhooks", "We try a webhook again 5 times in 24 hours. After that you can send it again by hand from the log.");

const pages = [rotate, usage, secrets, leaked, roles, limits, retries, batch, signature, webhookRetries];

const sampleQuery = "How do I replace an API key without downtime?";

const samples = [
  {
    words: ["webhook", "signature"],
    answer: "**Compare the signature in the header with your own.** Make yours from the raw text of the message and your webhook secret [1]. If they differ, answer with 401 and do nothing.\n\nWhen your server does not answer, we try again 5 times in 24 hours [2].",
    sources: ["webhook-signature", "webhook-retries"],
    results: [signature, webhookRetries, secrets],
    more: ["What happens when I hit the rate limit?"],
  },
  {
    words: ["limit", "429", "many calls"],
    answer: "**The API answers with 429**, and the `Retry-After` header says how long to wait [1]. A project can make 600 calls a minute.\n\n- Wait a little longer after each try, and send the same `Idempotency-Key` [2].\n- For large jobs, send up to 1,000 calls as one batch [3].",
    sources: ["rate-limits", "retries", "batch"],
    results: [limits, retries, batch, usage],
    more: ["How do I check a webhook?", "Who can make API keys?"],
  },
  {
    words: ["leak", "public", "stolen"],
    answer: "**Turn the key off first**, then look for the damage. Calls with it stop within a minute [1]. The page of the key shows its last calls and where they came from [2].\n\nThen make a new key and store it as a secret, not in your code [3].",
    sources: ["leaked-keys", "key-usage", "secrets"],
    results: [leaked, usage, secrets, rotate],
    more: ["Who can make API keys?", "How do I replace an API key without downtime?"],
  },
  {
    words: ["who can", "role", "admin"],
    answer: "**Owners and admins.** Developers see the names of the keys, but not the keys themselves [1].",
    sources: ["roles"],
    results: [roles, rotate],
    more: ["What if a key got into a public place?"],
  },
  {
    words: ["key", "rotate", "downtime"],
    answer: "**Make the new key first, and turn the old one off last.** Two keys can be active at the same time [1], so no call fails in between.\n\n1. Make a new key and store it as a secret in your project [2].\n2. Deploy, so your apps start to use it.\n3. Turn the old key off when it had no calls for 24 hours [3].",
    sources: ["rotate-keys", "secrets", "key-usage"],
    results: [rotate, secrets, usage, leaked, roles],
    more: ["What if a key got into a public place?", "Who can make API keys?"],
  },
];

/** The first search is already done when the page opens. */
export const firstSearch = { ...samples[4], query: sampleQuery };
