import type { ComponentDocs } from "./types";

export const titleReveal: ComponentDocs = {
  name: "title-reveal",
  whenToUse: ["The heading of a part of a page that people scroll to, on a website or in a story.", "One large title that should land with some weight."],
  whenNotToUse: [
    "Paragraphs, or text with links and other elements in it. Use text-reveal.",
    "The first title of a page that must be there at once. Use text-reveal, it needs no script to start.",
    "Headings in an app that people use every day. They would wait for it each time.",
    "Letters that move when pointed at. Use wave-text.",
  ],
  examples: [
    { title: "Five ways to appear", description: "It plays once when it comes into view. The button plays it again.", file: "examples/title-reveal/basic.tsx" },
    { title: "Letters", description: "A few large words, such as the name of a new version.", file: "examples/title-reveal/letters.tsx" },
    { title: "Blur", description: "Quiet, for a sentence with room around it.", file: "examples/title-reveal/blur.tsx" },
    { title: "Further down a page", description: "Scroll inside the box. Each title waits until you reach it.", file: "examples/title-reveal/page.tsx" },
  ],
  parts: [
    {
      name: "TitleReveal",
      description: "The heading itself, not something to put in a heading.",
      props: [
        { name: "children", type: "string", description: "The title, as one text." },
        { name: "as", type: '"h1" | "h2" | "h3" | "p"', default: '"h2"', description: "Which heading it is. Set the size with className." },
        { name: "by", type: '"words" | "letters" | "lines" | "wipe" | "blur"', default: '"words"', description: "Words or letters rise one after the other, lines rise as a whole, a wipe fills a pale title with ink from the first line to the last, and with blur each word starts soft and gets sharp." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "It is a real heading with the whole text in it, from the start.",
    "It plays once. After that it is plain text again.",
    "Without scripts the title shows by itself after two seconds. In print, and with reduced motion, it is simply there.",
  ],
  aiNotes: [
    "Do not wrap it in a heading. TitleReveal is the h2. Change it with as.",
    "children is one string, without line breaks or elements. The browser breaks the lines, on every screen size.",
    "You do not need an observer. It waits until people scroll to it, also inside a box that scrolls.",
    "Use one way on the whole page. Three different ones look like a demo.",
    "Letters are for one to four words. With more, people wait for the end. In a script with joined letters, such as Arabic, use words.",
    "To play it again, give it a new key.",
  ],
  related: ["text-reveal", "wave-text", "text-shimmer", "hero"],
};
