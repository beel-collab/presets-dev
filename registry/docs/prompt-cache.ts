import type { ComponentDocs } from "./types";

export const promptCache: ComponentDocs = {
  name: "prompt-cache",
  whenToUse: ["Showing developers what the prompt cache of an AI model saved, request by request.", "Finding the request where the cache broke, and the part that broke it."],
  whenNotToUse: [
    "How full the memory of the model is. Use a context meter.",
    "Time, tokens and cost of one answer. Use generation stats.",
    "Costs of a whole month. Use the usage billing block or a bar chart.",
    "People who do not pay for tokens. They do not need this.",
  ],
  examples: [
    { title: "A chat about a project", description: "Strong color is read in full, light color comes from the cache. In the fourth request the cache broke.", file: "examples/prompt-cache/basic.tsx" },
    { title: "Request by request", description: "The first request costs a little more, and each one after it pays that back.", file: "examples/prompt-cache/live.tsx" },
  ],
  parts: [
    {
      name: "PromptCache",
      props: [
        { name: "requests", type: "{ id, name, parts, cached, stored?, note? }[]", description: "Oldest first. parts is a list of { name, tokens } in the order they were sent. cached and stored are the numbers of tokens the model service reports." },
        { name: "price", type: "{ read, cached, stored? }", description: "What a million tokens cost. Without stored, putting tokens into the cache costs the same as read." },
        { name: "currency", type: "string", default: "\"USD\"", description: "The currency of the prices." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "names", type: "{ saved, extra, instead, fromCache, cached, read, empty }", description: "Your own words, such as for another language. Give only the ones to change." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Each request says its share from the cache and its cost as text. The bars are only a picture of that.",
    "Screen readers also get the tokens of each part.",
    "With reduced motion, a new request appears at once.",
  ],
  aiNotes: [
    "cached and stored come from the usage numbers of the answer. Do not guess them.",
    "Give parts in the order they are sent. A cache holds the start of a prompt, and the bar is colored from the start by the number in cached.",
    "The names of the parts have to be the same in every request, or they get new colors.",
    "If the service counts cached tokens apart from the other input tokens, add them all up for parts. cached must never be larger than their sum.",
    "It only counts the prompt. The price of the answer is not part of it.",
  ],
  related: ["context-meter", "generation-stats", "trace-viewer", "split-bar"],
};
