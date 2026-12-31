import type { ComponentDocs } from "./types";

export const waveText: ComponentDocs = {
  name: "wave-text",
  whenToUse: ["A large, friendly link at the end of a page.", "A few links in a menu or a footer of a website, as an answer to the pointer.", "A short text after good news."],
  whenNotToUse: [
    "A heading that should appear when people scroll to it. Use title-reveal.",
    "Text that says something is working. Use text-shimmer.",
    "Buttons and links in an app that people use all day, or longer texts.",
  ],
  examples: [
    { title: "A link", description: "Point at it, or reach it with the Tab key.", file: "examples/wave-text/basic.tsx" },
    { title: "In a menu", file: "examples/wave-text/links.tsx" },
    { title: "On demand", description: "A new number plays the wave.", file: "examples/wave-text/on-demand.tsx" },
  ],
  parts: [
    {
      name: "WaveText",
      description: "A span. Inside a link or a button, the whole link or button starts the wave.",
      props: [
        { name: "children", type: "string", description: "A few words, as one text." },
        { name: "play", type: "string | number", description: "Change this value to play the wave once, such as a count that goes up. The first value plays nothing." },
      ],
    },
  ],
  keyboard: [{ keys: "Tab", action: "The wave also plays when the link or button around it gets focus from the keyboard." }],
  accessibility: [
    "The text is always normal text. The moving letters are copies that screen readers do not see.",
    "It plays once and stops. Nothing loops.",
    "With reduced motion nothing moves.",
  ],
  aiNotes: [
    "Put it inside the link: <a><WaveText>Contact</WaveText></a>. It is not a link by itself, and alone it can not get focus.",
    "children is one string. Write {`${count} people`}, not {count} people.",
    "The wave says nothing on its own. Keep the usual hover and focus style of the link.",
    "Do not change play with a timer again and again. Once by itself is enough.",
    "It can not have a gradient as its text color. The letters move, and the gradient would start again in each one.",
  ],
  related: ["title-reveal", "text-reveal", "text-shimmer", "text-morph"],
};
