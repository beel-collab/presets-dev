import type { ComponentDocs } from "./types";

export const faq: ComponentDocs = {
  name: "faq",
  whenToUse: [
    "Answering what people ask before they buy, often after pricing.",
  ],
  whenNotToUse: [
    "Full help pages. Give each topic its own page.",
    "Only one or two questions. Write them on the page.",
  ],
  examples: [
    { title: "FAQ", file: "examples/faq/basic.tsx" },
    { title: "Two columns", description: "Every answer is open. For up to eight short ones.", file: "examples/faq/columns.tsx" },
    { title: "With a search", description: "Type data, or go through the topics.", file: "examples/faq/search.tsx" },
  ],
  parts: [
    {
      name: "Faq",
      description: "The answer to the first question is open at the start.",
      props: [
        { name: "questions", type: "{ question: string; answer: ReactNode; topic?: string }[]", description: "The most asked question first. topic groups them in the search layout." },
        { name: "layout", type: '"side" | "columns" | "search"', default: '"side"', description: "The title on the left, all answers open in two columns, or a search field with topics." },
        { name: "id", type: "string", default: '"faq"', description: "For links to this part of the page." },
        { name: "title", type: "string", default: '"Questions and answers"', description: "The heading." },
        { name: "children", type: "ReactNode", description: "Shown below the heading. Says where people can ask something else." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves between questions." },
    { keys: "Enter or Space", action: "Opens or closes the focused question." },
    { keys: "Esc", action: "In the search field: clears it." },
  ],
  accessibility: [
    "The search says how many answers it found.",
    "Each question is a button inside a heading.",
    "The browser's page search can find and open closed answers.",
  ],
  aiNotes: [
    "Take columns for a few short answers, side for five to eight, and search from about ten questions.",
    "The search looks into answers that are plain text. For an answer with links, put the important words into the question.",
    "Use only true answers. Ask the user about refunds, data and billing if you do not know.",
    "Start each answer with the answer, such as “Yes” or “No”.",
    "Say below the heading where people can ask something else, with a link to your contact form or your email.",
  ],
  related: ["accordion", "contact", "pricing"],
};
