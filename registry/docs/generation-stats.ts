import type { ComponentDocs } from "./types";

export const generationStats: ComponentDocs = {
  name: "generation-stats",
  whenToUse: [
    "Under an answer of an AI, for people who build with it or pay for it: how long it took, how fast it was, what it cost.",
    "Finding out why an answer felt slow: it waited, it thought, or it wrote a lot.",
  ],
  whenNotToUse: [
    "A chat for people who only want the answer. Leave it out there.",
    "How full the memory of the chat is. Use a context meter.",
    "Many steps and tools in one request. Use a trace viewer.",
    "What a feature costs each month. Use a cost calculator.",
  ],
  examples: [
    { title: "Under an answer", description: "One line. It opens and shows where the time went.", file: "examples/generation-stats/basic.tsx" },
    { title: "While it writes", description: "Press Answer again. The line counts until the last word.", file: "examples/generation-stats/live.tsx" },
  ],
  parts: [
    {
      name: "GenerationStats",
      props: [
        { name: "startedAt", type: "number", description: "When the question was sent, in milliseconds, as Date.now() gives it." },
        { name: "thinkingAt", type: "number", description: "When it started to think, for models that do." },
        { name: "firstAt", type: "number", description: "When the first word of the answer came." },
        { name: "endedAt", type: "number", description: "When the last word came. Without it, the answer is on its way and the line counts." },
        { name: "read, cached, written", type: "number", description: "Tokens the model read, how many of those it knew from before, and tokens it wrote. What you leave out is not shown." },
        { name: "cost, currency", type: "number, string", default: '"USD"', description: "What the answer cost, such as 0.0083." },
        { name: "model", type: "string", description: "The name of the model." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Starts open." },
        { name: "locale", type: "string", default: '"en-US"', description: "For the numbers. The words are English." },
      ],
    },
  ],
  keyboard: [{ keys: "Enter or Space", action: "Opens or closes it." }],
  accessibility: [
    "Every number is text. The bar is only for the eyes.",
    "It is not read out while it counts, because the answer is more important.",
    "On a narrow screen the line keeps the time and the cost. The rest is inside.",
  ],
  aiNotes: [
    "Take all times from the same clock. Do not mix the time of your server with Date.now() of the browser, or the wait can be less than nothing.",
    "Use the numbers of tokens and the cost from the answer of the AI service, usually in its last message. Do not count words.",
    "Tokens for thinking are part of written, because people pay for them. The speed counts them, and the time it took to think them.",
    "cost is in whole units: 0.0083 is less than a cent.",
    "Leave endedAt out while the answer comes in, and set it also when it was stopped or failed. Otherwise the line counts forever.",
  ],
  related: ["message", "context-meter", "response-feedback", "model-card", "trace-viewer"],
};
