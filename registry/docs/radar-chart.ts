import type { ComponentDocs } from "./types";

export const radarChart: ComponentDocs = {
  name: "radar-chart",
  whenToUse: ["Comparing the profile of two or three things on the same five to eight measures, such as test results or ratings.", "When the shape matters: strong on one side, weak on the other."],
  whenNotToUse: [
    "Reading or comparing exact numbers. Use a bar chart or a table.",
    "Measures with different units or scales, such as price and weight. Turn them into points first, or use a table.",
    "Four or more profiles. The lines cover each other.",
  ],
  examples: [
    { title: "Test results", description: "The numbers stand at each measure, in the order of the names below. Point near a measure to see where they are on the lines.", file: "examples/radar-chart/laptops.tsx" },
    { title: "Three profiles", description: "With other numbers, the shapes move to their new outline. When there is little room, the numbers show below the chart for the measure people point at.", file: "examples/radar-chart/three.tsx" },
  ],
  parts: [
    {
      name: "RadarChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, values }[]", description: "The measures, clockwise from the top, at least three. values has one number for each profile, or null for no number." },
        { name: "series", type: "string[]", description: "The names of the profiles, in the order of the numbers." },
        { name: "max", type: "number", description: "The number at the outer edge, such as 5 for ratings. Without it, a round number above the highest value." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and reads the first measure." },
    { keys: "Right / Left arrow", action: "Moves clockwise or back to the next measure." },
    { keys: "Home / End", action: "Moves to the first or last measure." },
    { keys: "Esc", action: "Hides the numbers." },
  ],
  accessibility: ["Screen readers say each measure with the numbers of all profiles. All of them are also in a hidden table.", "The profiles differ by color and dash, and the numbers at each measure have the same order as the names below the chart."],
  aiNotes: [
    "The chart fills the width it gets, up to 512 pixels, and stands in the middle.",
    "There are no numbers on the rings, because each measure has its own. Say the scale in the title or the text below it, such as points out of 100.",
    "All measures share one scale from 0 to max. Do not mix units.",
    "More has to be better, or worse, on every measure. Turn around the ones that go the other way, such as weight, and say so in the text.",
    "Always set max when the scale has a known end, such as 5 or 100. Otherwise the best value looks perfect.",
    "The order of the measures changes the shape. Keep related ones next to each other, and do not sort by value.",
    "Do not read anything into the size of the area. Only the distance on each line means something.",
  ],
  related: ["bar-chart", "table", "line-chart"],
};
