import type { ComponentDocs } from "./types";

export const rollingText: ComponentDocs = {
  name: "rolling-text",
  whenToUse: ["Short texts that are updated while people look, such as a time, a gate, a code or a status.", "Texts that mix letters and numbers."],
  whenNotToUse: [
    "A plain number with a currency or a language of its own. Use animated-counter, it also writes the number.",
    "A word that keeps most of its letters, such as Follow and Following. Use text-morph.",
    "Sentences, or text that has to wrap. Change them at once.",
    "A clock that changes every second. Plain text is calmer.",
  ],
  examples: [
    { title: "The next release", description: "Press the button, also halfway. Only what changed rolls.", file: "examples/rolling-text/basic.tsx" },
    { title: "A line of builds", file: "examples/rolling-text/board.tsx" },
  ],
  parts: [
    {
      name: "RollingText",
      props: [
        { name: "children", type: "string", description: "The text. When it changes, the letters that are different roll to the new ones." },
        { name: "direction", type: '"up" | "down"', description: "Which way it rolls. Without it, a lower number rolls down and everything else rolls up." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The text is always normal text, so screen readers, search and copy get the whole text. The rolling letters are hidden from them.",
    'It does not announce a change. Put role="status" on the element around it when people should hear it.',
    "With reduced motion the new text is there at once.",
  ],
  aiNotes: [
    "Keep the same RollingText on the page and change its children. With a new key there is nothing to roll from.",
    "children is one string. Write {`${count} left`}, not {count} left.",
    "It stays on one line and never cuts the text. Keep it short.",
    "In a grid or a flex column, add justify-self-start or self-start. A stretched one can not follow the width of its text.",
    "In a list, use the place as the key when rows should roll to other content, and the id when rows come and go.",
  ],
  related: ["animated-counter", "text-morph", "countdown", "stat-card"],
};
