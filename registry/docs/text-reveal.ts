import type { ComponentDocs } from "./types";

export const textReveal: ComponentDocs = {
  name: "text-reveal",
  whenToUse: ["The main title of a page, or one strong sentence further down.", "At most a few times on a page."],
  whenNotToUse: [
    "Text in an app that people use every day. They would wait for it each time.",
    "Every title of a page. It loses its effect and slows people down.",
    "Words that say something is working. Use text shimmer.",
    "A heading further down a page that should land with more weight. Use title-reveal.",
  ],
  examples: [
    { title: "Words", description: "Word by word for the title, line by line for the text. It plays once when you see it.", file: "examples/text-reveal/basic.tsx" },
    { title: "Lines", description: "Lines can hold other elements, such as a name in another color.", file: "examples/text-reveal/lines.tsx" },
    { title: "Blur", description: "Each word gets sharp. For one short title.", file: "examples/text-reveal/blur.tsx" },
    { title: "Wipe", description: "Uncovered from the first letter to the last, at the speed of quick reading.", file: "examples/text-reveal/wipe.tsx" },
  ],
  parts: [
    {
      name: "TextReveal",
      description: "A span inside your heading or paragraph.",
      props: [
        { name: "by", type: '"word" | "line"', default: '"word"', description: "One word after the other, or line by line from the top." },
        { name: "effect", type: '"rise" | "blur" | "wipe"', default: '"rise"', description: "How a word comes in. Only for words, not with by=\"line\"." },
        { name: "children", type: "string | ReactNode", description: 'Plain text for words. With by="line" also other elements.' },
        { name: "delay", type: "number", default: "0", description: "Seconds to wait before it starts." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The text is on the page from the start, also without scripts, so screen readers and search engines find it.",
    "It plays once. After that it is plain text again.",
    "With reduced motion, and in print, the text is simply there.",
  ],
  aiNotes: [
    "Put it inside the heading: <h1><TextReveal>Title</TextReveal></h1>. It is a span, not a heading.",
    "For words, children must be one string. Do not put elements or line breaks in it.",
    "Text further down waits until it is on screen. You do not need an observer or an extra class.",
    "To play it again, give it a new key. Replay in the examples does only that, and does not belong on a real page.",
    "Use one effect on a page. blur looks best on short, large titles, and wipe on one or two sentences.",
    "Keep delay under half a second. Longer looks like a slow page.",
  ],
  related: ["title-reveal", "wave-text", "text-shimmer", "animated-counter", "hero"],
};
