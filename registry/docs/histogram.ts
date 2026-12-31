import type { ComponentDocs } from "./types";

export const histogram: ComponentDocs = {
  name: "histogram",
  whenToUse: [
    "Showing how many fall in each range, such as homes by rent or visits by load time.",
    "Telling somebody where they stand in a crowd.",
  ],
  whenNotToUse: [
    "Comparing named things, such as teams. Use a bar chart.",
    "Picking a lowest and a highest value. Use a slider with bars, see its first example.",
    "Fewer than about 30 numbers. Use a beeswarm chart, which shows each one.",
  ],
  examples: [
    { title: "Where you stand", description: "The mark stays in place while people compare other homes.", file: "examples/histogram/basic.tsx" },
    { title: "A long end", description: "upTo counts the few very slow visits in one last range.", file: "examples/histogram/long-tail.tsx" },
    { title: "Counted on the server", file: "examples/histogram/counted.tsx" },
  ],
  parts: [
    {
      name: "Histogram",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "number[] | { from, to, count }[]", description: "Every single number, or ranges you have counted. Ranges must have the same width." },
        { name: "names", type: "{ value, count, middle? }", description: "What the scale measures, what is counted, and the word for the middle value. It starts as \"Middle\"." },
        { name: "mark", type: "{ value, label }", description: "One value to find in the crowd. The chart also says how many are lower." },
        { name: "step", type: "number", description: "The width of a range. Without it, the chart picks a round one." },
        { name: "upTo", type: "number", description: "Counts everything from here on in one last range. Use a multiple of step." },
        { name: "middle", type: "boolean", default: "true", description: "Shows the value in the middle." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the values, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-80. It starts at h-72." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart, to the range of the marked value." },
    { keys: "Left / Right arrow", action: "Moves to the range before or after." },
    { keys: "Home / End", action: "Moves to the first or last range." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say the range, the count and the share. The middle and the marked value are said as a sentence.",
    "The marked range has a line and a name, not only a stronger color.",
  ],
  aiNotes: [
    "Pass the raw numbers. Do not count them first, unless they are too many to send to the browser.",
    "Do not mix the two kinds of data, and do not pass ranges of different widths. A wider range would look too important.",
    "step and upTo only work with raw numbers.",
    "Set step yourself when people switch between data sets, so the bars stay comparable.",
    "The middle is the median, not the average. Say it that way in the text around it.",
    "names.count is a plural word in lower case, such as homes.",
  ],
  related: ["beeswarm-chart", "bar-chart", "slider", "scatter-chart"],
};
