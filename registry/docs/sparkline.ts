import type { ComponentDocs } from "./types";

export const sparkline: ComponentDocs = {
  name: "sparkline",
  whenToUse: ["Showing the way to a number right beside it, in a table row, a list or a sentence.", "Comparing the shape of many small lines at a glance."],
  whenNotToUse: ["People need to read the numbers. Use a line chart.", "The number stands on its own in a card. Use a stat card, which has a small line of its own."],
  examples: [
    { title: "In a list", description: "The band shows the normal range, so a number that leaves it stands out.", file: "examples/sparkline/services.tsx" },
    { title: "Beside a number", description: "Bars for amounts, a line for a level. The rings mark the lowest and the highest number.", file: "examples/sparkline/numbers.tsx" },
    { title: "New numbers", description: "The line moves to the new numbers. It stops where there are none yet.", file: "examples/sparkline/live.tsx" },
  ],
  parts: [
    {
      name: "Sparkline",
      props: [
        { name: "values", type: "(number | null)[]", description: "The numbers, oldest first. Use null for a missing number." },
        { name: "label", type: "string", description: "What the numbers are. With it, screen readers hear the newest, lowest and highest number. Without it, they skip the picture." },
        { name: "variant", type: "\"line\" | \"bars\"", default: "\"line\"", description: "Bars start at zero. A line uses the whole height." },
        { name: "last", type: "boolean", default: "false", description: "Marks the newest number with a dot, or with a stronger bar." },
        { name: "extremes", type: "boolean", default: "false", description: "Marks the lowest and the highest number." },
        { name: "normal", type: "[low, high]", description: "The normal range, as a soft band behind the numbers. With last, the dot turns red outside it." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How screen readers hear the numbers." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "The size, such as h-8 w-28. It starts at h-6 w-20." },
      ],
    },
  ],
  keyboard: [],
  accessibility: ["With label it is one picture with a short text for screen readers. Without label it is hidden from them.", "It is only a picture, so the number that matters has to stand beside it as text."],
  aiNotes: [
    "Always write the newest number as text next to it. The picture has no scale and no number box.",
    "A line uses its whole height, so a tiny change can look large. Add normal to show what is usual.",
    "In a table with many rows, lines with different scales cannot be compared by height, only by shape.",
    "normal has to come from your own data or limits. Do not guess it.",
    "Words like \"above normal\" are not added for you. Write them when it matters, because the band alone is easy to miss.",
  ],
  related: ["stat-card", "line-chart", "table"],
};
