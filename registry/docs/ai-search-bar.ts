import type { ComponentDocs } from "./types";

export const aiSearchBar: ComponentDocs = {
  name: "ai-search-bar",
  whenToUse: ["Searching help pages, docs or notes in a small place, such as the top of a page or a dialog, with a short answer above the pages.", "When people type a question as often as a word."],
  whenNotToUse: [
    "A whole page for searching, with texts from each page and questions to ask next. Use the AI search block.",
    "Asking more questions after the answer. Use the AI chat block.",
    "Commands and pages of your own app. Use a command menu.",
    "Filtering a list that is on the page. Use a search field.",
  ],
  examples: [
    { title: "Docs", description: "Type “webhook” or “rate limit”. Point at a number to find its page.", file: "examples/ai-search-bar/basic.tsx" },
    { title: "Without an answer", description: "When the answer fails, the pages stay.", file: "examples/ai-search-bar/failed.tsx" },
  ],
  parts: [
    {
      name: "AiSearchBar",
      props: [
        { name: "onSearch", type: "(query: string) => void", description: "Runs shortly after the last letter, and at once with Enter. With an empty text when people clear the field." },
        { name: "results", type: "{ id, title, href, section? }[]", description: "The pages that fit. Leave them out while you look for them, and gray lines show." },
        { name: "answer", type: "string", description: "The answer so far, as markdown. Write marks such as [1] after the facts." },
        { name: "sources", type: "string[]", description: "The ids of the results the answer uses. The first one is number 1." },
        { name: "writing", type: "boolean", default: "false", description: "The answer is still on its way." },
        { name: "failed", type: "boolean", default: "false", description: "Says that the answer did not work. The results stay." },
        { name: "defaultValue", type: "string", description: "What stands in the field at first. It does not start a search." },
        { name: "delay", type: "number", default: "300", description: "Milliseconds to wait after the last letter." },
        { name: "names", type: "{ label, placeholder, answer, writing, results, searching, source, failed, nothing }", description: "Your own words, such as for another language. Give only the ones to change." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In the field, searches at once. On a page, opens it." },
    { keys: "Up / Down arrow", action: "Moves from the field through the pages and back." },
    { keys: "Esc", action: "In the field, clears the search." },
    { keys: "Tab", action: "Moves through the numbers in the answer and the pages." },
  ],
  accessibility: [
    "Screen readers hear when it searches, and the whole answer once it is done, not every word on its way.",
    "Each number in the answer is a link with the name of its page.",
    "The box of the answer has its height from the start, so the pages below do not move away under the pointer.",
  ],
  aiNotes: [
    "Send the results as soon as you have them. Do not wait for the answer.",
    "Stop the older search when onSearch runs again, or its answer comes in under the new question.",
    "sources holds ids from results. A source that is not in results gets a number without a link.",
    "When the pages do not answer the question, leave answer out. Do not let the model guess.",
    "Asking a model on every pause costs money. Raise delay, or ask it only for text with several words.",
    "Your links are normal links. For the router of your app, handle the click on a parent.",
  ],
  related: ["ai-search", "search-field", "command-menu", "sources"],
};
