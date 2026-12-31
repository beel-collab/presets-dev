import type { ComponentDocs } from "./types";

export const manifesto: ComponentDocs = {
  name: "manifesto",
  whenToUse: ["One thing your company believes, in a few sentences, in the middle of a page."],
  whenNotToUse: ["Explaining what the product does. Use features.", "Text with links, lists or more than about 90 words. Use normal text.", "The top of a page. Use hero."],
  examples: [{ title: "Manifesto", description: "Scroll slowly. The words light up at the speed you read.", file: "examples/manifesto/basic.tsx" }],
  parts: [
    {
      name: "Manifesto",
      props: [
        { name: "title", type: "string", description: "One short line above the text." },
        { name: "text", type: "string", description: "What the company believes, in 40 to 90 words." },
        { name: "picture", type: "ReactNode", description: "An img above the title. It is cut to a square." },
        { name: "signature", type: "string", description: "Who says it, such as the names of the founders." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The text can be read before it lights up. The gray has a contrast of at least 3 to 1, enough for text of this size.",
    "With reduced motion, all words are in full color from the start.",
    "Screen readers get the text in one piece, not word by word.",
  ],
  aiNotes: [
    "Write the text for this company, with the people who run it. Do not take over the one in the example.",
    "It uses CSS only. Do not replace it with a scroll listener or a motion library.",
    "It needs a page that scrolls. At the very end of a page the last words can stay gray, so put another section or a footer below it.",
    "A parent with overflow hidden or auto stops the effect. Use overflow-clip.",
    "Do not make the text smaller than text-2xl. The gray is only allowed for large text.",
    "In browsers without scroll-driven animations the words are all in full color. Nothing has to be added for them.",
  ],
  related: ["hero", "testimonials", "cta"],
};
