import type { ReactNode } from "react";
import type { AnswerPart, Chat, ChatMessage, StreamAnswer } from "@/components/presets/ai-chat-state";
import { AppLogo } from "@/registry/examples/logos/app-logo";

// Stands in for your server. It gives back a ready answer piece by piece.
export const streamAnswer: StreamAnswer = async function* ({ messages, signal }) {
  const question = messages.at(-1)?.text ?? "";
  const { parts, text } = samples.find((sample) => sample.question === question) ?? other;
  await wait(500, signal);
  for (const part of parts) {
    if (part.type === "call") {
      const startedAt = Date.now();
      yield { type: "call", call: { ...part.call, label: part.now, status: "running", startedAt } };
      await wait(1100, signal);
      yield { type: "call", call: { ...part.call, status: "done", startedAt, endedAt: Date.now() } };
    } else yield part;
  }
  await wait(300, signal);
  for (let at = 0; at < text.length; at += 5) {
    yield { type: "text", text: text.slice(at, at + 5) };
    await wait(18, signal);
  }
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

type SamplePart = Exclude<AnswerPart, { type: "call" | "text" }> | (Extract<AnswerPart, { type: "call" }> & { now: string });

// Sample content from here on: a team that builds an online shop.
const issues = {
  type: "call",
  now: "Reading the project Release 4.12",
  call: { id: "issues", icon: <AppLogo app="linear" />, label: "Read the project Release 4.12", result: "2 of 14 issues are still open.", input: { project: "Release 4.12", state: "open" }, output: "PRE-311  Keep the tax rate for one hour\nPRE-318  Update the docs for the new checkout" },
} as const;
const pulls = {
  type: "call",
  now: "Searching the pull requests",
  call: { id: "pulls", icon: <AppLogo app="github" />, label: "Searched the pull requests", result: "#482 has the fix, and waits for a review.", input: { repository: "presets/web", milestone: "4.12" }, output: { number: 482, title: "Look up the tax rate once", checks: "All 148 pass", review: "Not started" } },
} as const;

const samples: { question: string; icon: ReactNode; title: string; parts: SamplePart[]; text: string }[] = [
  {
    question: "Can we release 4.12 today?",
    icon: <AppLogo app="linear" />,
    title: "Can 4.12 go out today",
    parts: [
      issues,
      pulls,
      { type: "source", source: { title: "Release 4.12", site: "Linear", url: "https://example.com/linear/release-4-12", text: "14 issues, 12 done. Open: PRE-311 and PRE-318." } },
      { type: "source", source: { title: "Look up the tax rate once, #482", site: "GitHub", url: "https://example.com/github/482", text: "All 148 checks pass. No review yet." } },
    ],
    text: `Almost, one review is missing. **Pull request #482 fixes the slow checkout, and nobody has read it yet** [2].

| Issue | State | Who |
| :--- | :--- | :--- |
| PRE-311, slow checkout | Waits for a review | Owen Adams |
| PRE-318, new docs | Half done | Lena Hoff |

The other 12 issues are done [1]. The docs can also follow a day later, so the release only needs the review.`,
  },
  {
    question: "Why does this query read the whole table?",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </svg>
    ),
    title: "A query that reads the whole table",
    parts: [],
    text: `Because \`lower(email)\` hides the index. The index holds the emails as people wrote them, so the database has to change every row before it can compare.

Make an index on the same words the query uses:

\`\`\`sql
create index concurrently customers_email_lower
  on customers (lower(email));
\`\`\`

With \`concurrently\`, people can go on ordering while it is made.`,
  },
  {
    question: "Which pages got slower this month?",
    icon: <AppLogo app="sentry" />,
    title: "Pages that got slower",
    parts: [
      { type: "call", now: "Reading the page times", call: { id: "times", icon: <AppLogo app="sentry" />, label: "Read the times of 31 pages", result: "Two pages got slower.", output: "/checkout: 0.5 s to 2.6 s\n/orders: 0.7 s to 1.1 s\nAll others: less than 0.1 s of change" } },
      { type: "source", source: { title: "Page times, December", site: "Sentry", url: "https://example.com/sentry/pages", text: "/checkout went from 0.5 to 2.6 seconds on Thursday." } },
    ],
    text: `Two of 31 pages [1].

1. **Checkout**, from 0.5 to 2.6 seconds. It started with version 4.12 on Thursday.
2. **Orders**, from 0.7 to 1.1 seconds. It grows a little every week, with the number of orders.

The checkout comes first. Pull request #482 already has a fix for it.`,
  },
  {
    question: "Write the release notes for 4.12",
    icon: <AppLogo app="notion" />,
    title: "Release notes for 4.12",
    parts: [{ type: "call", now: "Reading 12 merged pull requests", call: { id: "merged", icon: <AppLogo app="github" />, label: "Read 12 merged pull requests", output: { features: 3, fixes: 8, "only for the team": 1 } } }],
    text: `Here is a first version for people who use the shop.

> **New in 4.12**
>
> - You stay signed in on your own computer for 30 days.
> - The checkout is on one page.
> - You can pay with a card you saved before.
>
> We also fixed eight smaller things.

I left out the change to our tests, because customers do not see it.`,
  },
];

export const firstQuestions = samples.map(({ question, icon }) => ({ question, icon }));

const other = {
  parts: [] as SamplePart[],
  text: `This answer is only a sample, because this example has no AI.

Pass \`stream\` with a call to your server. The rest already works:

- Stop, try again, and edit a question. Earlier versions stay.
- Open another chat while this one writes. It goes on, and the list shows when it is done.
- Search looks into every message, not only the titles.`,
};

const day = 86_400_000;
/** Once for all chats, so their order is the same on the server and in the browser. */
const now = Date.now();

function chat(id: string, daysAgo: number, title: string, lines: string[], more: Partial<ChatMessage> = {}): Chat {
  // Whole days ago, so the server and the browser put a chat into the same group.
  const date = now - daysAgo * day;
  return {
    id,
    title,
    date,
    messages: lines.map((text, index) => ({
      id: `${id}-${index}`,
      parent: index ? `${id}-${index - 1}` : undefined,
      from: index % 2 ? "ai" : "person",
      text,
      date,
      ...(index === lines.length - 1 && more),
    })),
  };
}

const [release] = samples;

export const sampleChats: Chat[] = [
  chat("release", 0, release.title, [release.question, release.text], {
    calls: [
      { ...issues.call, status: "done", startedAt: 0, endedAt: 760 },
      { ...pulls.call, status: "done", startedAt: 760, endedAt: 1960 },
    ],
    sources: release.parts.flatMap((part) => (part.type === "source" ? part.source : [])),
  }),
  chat("retry", 0, "Try a failed payment again", [
    "How often should we try a failed payment again?",
    "Four times over two weeks: after 1, 3, 7 and 14 days. Send an email each time with a link to change the card.\n\nStop at once when the bank says the card was lost or stolen.",
  ]),
  chat("types", 1, "A type for all routes", [
    "Can I get a type with all routes of the app?",
    "Yes. Put the routes in one list, and make the type from it.\n\n```ts\nexport const routes = [\"/\", \"/orders\", \"/checkout\"] as const;\nexport type Route = (typeof routes)[number];\n```\n\nA typo in a link is now an error before you release.",
  ]),
  chat("limits", 4, "Limits for the public API", ["What is a fair limit for our public API?", "Start with 100 requests a minute for each key. That is three times what your busiest customer needs today. Answer with status 429 and say when to try again."]),
  chat("invite", 6, "Shorter invite email", ["Make this invite email shorter", "Lena invited you to **Presets**. Open the link to join. It works for 7 days.\n\nThat is all people need. The rest can wait until they are in."]),
  chat("index", 19, "Order of columns in an index", ["Does the order of columns in an index matter?", "Yes. Put the column you compare with `=` first, and the one you sort by after it. For orders of one customer by date, that is `(customer_id, created_at)`."]),
  chat("names", 33, "Names for the new plan", ["Give me five short names for a plan between Pro and Business", "Team, Plus, Studio, Growth, Crew. I like **Team** best, because it says who it is for."]),
];
