import type { ComponentDocs } from "./types";

export const cta: ComponentDocs = {
  name: "cta",
  whenToUse: [
    "The end of a landing page, after people have read about the product.",
  ],
  whenNotToUse: [
    "The top of the page. Use the hero.",
    "More than one per page. A low banner halfway down a long page is the only exception.",
  ],
  examples: [
    { title: "Centered", file: "examples/cta/basic.tsx" },
    { title: "Split", description: "Words on one side, a photo or your app on the other.", file: "examples/cta/split.tsx" },
    { title: "Banner", description: "One low row between two sections, or above the footer.", file: "examples/cta/banner.tsx" },
  ],
  parts: [
    {
      name: "Cta",
      props: [
        { name: "title", type: "string", description: "One sentence that says what people do next." },
        { name: "text", type: "ReactNode", description: "What it costs or what they need. One or two short sentences." },
        { name: "action", type: "{ label, href }", description: "The main link." },
        { name: "second", type: "{ label, href }", description: "A quieter second way, such as talking to somebody." },
        { name: "layout", type: '"centered" | "split" | "banner"', default: '"centered"', description: "A quiet box, words next to a picture, or one low row." },
        { name: "picture", type: "ReactNode", description: "For split: a photo or a picture of your app. It fills its half." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the link." },
  ],
  accessibility: [
    "The title is a heading.",
    "The links are real links, so people can open them in a new tab.",
    "Give the picture in split an alt text, or an empty one when it is only decoration.",
  ],
  aiNotes: [
    "Use the same link and label as the main link in the hero.",
    "Say only what is true. Do not write “No credit card needed” if a card is needed.",
    "Keep it to one button. second is a plain link on purpose.",
  ],
  related: ["hero", "button", "newsletter"],
};
