import type { ComponentDocs } from "./types";

export const hero: ComponentDocs = {
  name: "hero",
  whenToUse: [
    "The first section of a landing page, with a photo or a picture of your app.",
    "A page that starts with words alone. Leave picture out, and they stand in the middle.",
  ],
  whenNotToUse: [
    "Pages inside an app. Use a short page title.",
    "A second section on the same page. It holds the page's only h1.",
    "A website that must not look like others. Many start with words on the left and a picture on the right, so draw that first screen yourself.",
  ],
  examples: [
    { title: "With your app", file: "examples/hero/basic.tsx" },
    { title: "With a photo", description: "Pass an img. It gets its shape and round corners by itself.", file: "examples/hero/photo.tsx" },
    { title: "Only words", description: "Without a picture, the words stand in the middle.", file: "examples/hero/words.tsx" },
  ],
  parts: [
    {
      name: "Hero",
      props: [
        { name: "title", type: "ReactNode", description: "The headline: what you do, and for whom. It is the h1 of the page." },
        { name: "text", type: "ReactNode", description: "One or two sentences below the headline." },
        { name: "action", type: "{ label, href }", description: "The main link." },
        { name: "second", type: "{ label, href }", description: "A second, quieter link." },
        { name: "picture", type: "ReactNode", description: "An img, or a picture of your app. Without it, the words stand in the middle." },
        { name: "children", type: "ReactNode", description: "Something small below the links, such as “No card needed”." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the two links." },
  ],
  accessibility: [
    "The headline is the page's h1.",
    "Give the picture an alt text that says what it shows. A drawing made of many parts needs role=\"img\" and one aria-label, as in the first example.",
  ],
  aiNotes: [
    "Write a headline that says what the product does and for whom. Avoid empty words such as “powerful” or “seamless”.",
    "Pass a real screenshot or photo as picture. The release list in the first example is a drawing of a made-up product, so do not copy it.",
    "Keep one main link and at most one second link.",
    "Do not add another h1 to the page.",
  ],
  related: ["features", "logos", "cta", "site-header"],
};
