import type { ComponentDocs } from "./types";

export const aiSearch: ComponentDocs = {
  name: "ai-search",
  whenToUse: ["The search of a help center, a handbook or a shop, where people ask real questions."],
  whenNotToUse: [
    "A small place, such as the top of a page or a dialog. Use the AI search bar.",
    "A conversation with many turns. Use AI chat.",
    "Jumping to a page or an action by name. Use a command menu.",
    "Filtering a list that is already on the page. Use a search field.",
  ],
  examples: [
    {
      title: "AI search",
      description: "Point at a number in the answer, and its result lights up. Or the other way around.",
      file: "examples/ai-search/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AiSearch",
      props: [
        { name: "search", type: "SearchWithAnswer", description: "Gets { query, signal } and gives back pieces: results, source, text and more. Throw an error when it did not work." },
        { name: "defaultQuery", type: "string", description: "Searched when the page opens, for example from the address of the page." },
        { name: "defaultSearch", type: "{ query, results, sources, answer, more }", description: "A search that is already done when the page opens, for example by your server. It shows at once, and defaultQuery is not searched." },
        { name: "onSearch", type: "(query: string) => void", description: "Called with each new search." },
        { name: "suggestions", type: "string[]", default: "[]", description: "Questions to show before the first search, and when nothing was found." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In the field: searches. On a result or a number: opens the page." },
    { keys: "Escape", action: "Clears the field." },
    { keys: "Tab", action: "Moves through the numbers in the answer, the next questions and the results. A number with focus shows its source." },
  ],
  accessibility: [
    "The answer is read out once, when it is finished.",
    "After a ready question, stop or try again, the focus is on the answer.",
    "Results in the answer say their number, so the link between both does not depend on pointing.",
    "On phones the keyboard closes after a search, and the results come after the answer.",
  ],
  aiNotes: [
    "search calls your server. It is an async generator: yield pieces and throw when it fails.",
    "Yield results first, as soon as you have them. People can use them while the answer is still being written.",
    "Yield a source for each result the AI uses, in the order of the numbers and before the text that names it. Its id has to be the id of a result.",
    "Send the results the answer uses first, in the order of their numbers. Then the numbers run down the list.",
    "Tell your AI to answer only from the results, and to put [1] after each fact. When the results do not answer the question, yield no text. Then people read No short answer.",
    "Each new question is a new search. Nothing from the one before is sent along.",
    "Put the query into the address of the page in onSearch and give it back as defaultQuery, so people can share a search.",
    "Results open in the same tab, like in any search. The numbers in the answer open a new one.",
  ],
  related: ["ai-search-bar", "sources", "search-field", "ai-chat", "knowledge-base"],
};
