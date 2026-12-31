import type { ComponentDocs } from "./types";

export const accordion: ComponentDocs = {
  name: "accordion",
  whenToUse: [
    "Common questions, where people need only one or two answers.",
    "Extra details that would make a page too long.",
  ],
  whenNotToUse: [
    "Text everyone needs to read. Show it on the page.",
    "Switching between views of the same thing. Use tabs.",
  ],
  examples: [
    { title: "Basic", description: "One answer is open at a time.", file: "examples/accordion/basic.tsx" },
    { title: "Several open", description: "Set multiple to let more than one stay open.", file: "examples/accordion/multiple.tsx" },
  ],
  parts: [
    {
      name: "Accordion",
      description: "Holds the items.",
      props: [
        { name: "defaultValue", type: "string[]", description: "The items that are open first." },
        { name: "value", type: "string[]", description: "The open items, when you control them." },
        { name: "onValueChange", type: "(value) => void", description: "Called when an item opens or closes." },
        { name: "multiple", type: "boolean", default: "false", description: "Lets more than one item stay open." },
        { name: "hiddenUntilFound", type: "boolean", default: "true", description: "Lets the browser's page search find and open closed items." },
        { name: "...props", type: "Base UI Accordion.Root props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "AccordionItem",
      description: "One question and its answer.",
      props: [
        { name: "value", type: "string", description: "A unique name for the item." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the item from opening or closing." },
      ],
    },
    {
      name: "AccordionTrigger",
      description: "The question. Pressing it opens or closes the answer.",
      props: [
        { name: "as", type: "\"h2\" | \"h3\" | \"h4\"", default: "\"h3\"", description: "The heading level that fits the page." },
      ],
    },
    {
      name: "AccordionContent",
      description: "The answer.",
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves between questions." },
    { keys: "Enter or Space", action: "Opens or closes the focused question." },
  ],
  accessibility: [
    "Each question is a button inside a real heading.",
    "Screen readers hear if an answer is open or closed.",
    "The opening movement is off for people who ask for less motion.",
  ],
  aiNotes: [
    "Give each AccordionItem its own value. defaultValue is always a list, even for one item.",
    "Set as on AccordionTrigger so heading levels do not skip. Under an h2, use h3.",
    "Do not hide prices, errors or steps people must see inside a closed item.",
  ],
  related: ["tabs", "faq"],
};
