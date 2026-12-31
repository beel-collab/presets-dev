import type { ComponentDocs } from "./types";

export const animatedCounter: ComponentDocs = {
  name: "animated-counter",
  whenToUse: ["One number that changes while people look at it, such as a price after switching to yearly.", "A live total, such as tokens used or orders today."],
  whenNotToUse: [
    "Numbers that never change. Write them as text.",
    "A table full of numbers that change at the same time. That is too much movement.",
    "A clock or a timer that changes every second. Plain text is calmer.",
    "Text with letters in it, such as a gate, a code or a status. Use rolling-text.",
  ],
  examples: [
    { title: "Basic", file: "examples/animated-counter/basic.tsx" },
    { title: "Languages and formats", description: "Every sign is where that language puts it.", file: "examples/animated-counter/formats.tsx" },
  ],
  parts: [
    {
      name: "AnimatedCounter",
      description: "A span with the number. It takes the size, weight and color of the text around it.",
      props: [
        { name: "value", type: "number", description: "The number. When it changes, it rolls to the new one." },
        { name: "format", type: "Intl.NumberFormatOptions", description: 'How to write it, such as { style: "currency", currency: "USD" }.' },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the number." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers get the whole number as one text, never single digits.",
    "Changes are not announced, because many counters change often.",
    "With reduced motion, the new number shows at once.",
  ],
  aiNotes: [
    "It does not count up when the page opens. It only moves when value changes.",
    "Pass the number, not text. Use format for the currency, percent or decimals.",
    'If people must hear a change, put role="status" on the element around it.',
    "Fix the decimals with minimumFractionDigits when they come and go, so the width stays the same.",
    "For percent, 0.5 is 50%, as in Intl.NumberFormat.",
  ],
  related: ["rolling-text", "stat-card", "text-reveal"],
};
