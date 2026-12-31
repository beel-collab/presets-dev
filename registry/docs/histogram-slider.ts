import type { ComponentDocs } from "./types";

export const histogramSlider: ComponentDocs = {
  name: "histogram-slider",
  whenToUse: [
    "A filter for price, size or age, where people should see how many results they keep.",
    "A range where most results sit close together, so people know where to look.",
  ],
  whenNotToUse: [
    "You do not know how the results are spread. Use a slider with two values.",
    "The chart is there to read, not to filter. Use a histogram.",
    "People need exact numbers. Use two number fields.",
  ],
  examples: [
    { title: "Price filter", description: "Give it every price. It draws the bars and counts.", file: "examples/histogram-slider/basic.tsx" },
    { title: "Counted by a server", description: "Switch the kind of home. The bars move, and the range stays.", file: "examples/histogram-slider/counted.tsx" },
  ],
  parts: [
    {
      name: "HistogramSlider",
      props: [
        { name: "label", type: "string", description: "What the scale measures. Both handles are named after it." },
        { name: "data", type: "number[] | { from, count }[]", description: "The number of every result, such as each price. Or bars that your server counted, lowest first." },
        { name: "min / max", type: "number", description: "The two ends of the scale." },
        { name: "step", type: "number", default: "1", description: "The size of one step. With counted bars, use the width of a bar." },
        { name: "bars", type: "number", default: "30", description: "How many bars to draw from a list of numbers." },
        { name: "defaultValue", type: "[number, number]", default: "[min, max]", description: "The range it starts with." },
        { name: "value", type: "[number, number]", description: "The range, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called on every change, also many times during a drag." },
        { name: "onValueCommitted", type: "(value) => void", description: "Called once, when people let go or press a key. Use it to search." },
        { name: "openEnd", type: "boolean", default: "false", description: "The last bar also holds everything above max, and the highest value reads “$400+”." },
        { name: "names", type: "{ one, other }", default: "result / results", description: "What is counted, for one and for more." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How the numbers are written and read out, such as money." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language used for the numbers." },
        { name: "name", type: "string", description: "The form field name. A form gets two entries with it." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks changes." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move by one step." },
    { keys: "Shift + arrow, Page Up / Page Down", action: "Move by about a tenth of the scale." },
    { keys: "Home / End", action: "Go to the end of the scale, or to the other handle." },
    { keys: "Tab", action: "Moves between the two handles." },
  ],
  accessibility: [
    "Each handle is a real range input, named “Price per night, lowest” and “Price per night, highest”.",
    "The bars are hidden from screen readers. The range and the count under them are text.",
    "The count is not announced on every step, because the handle already says its value.",
  ],
  aiNotes: [
    "Leave max near where most results end and set openEnd. One very expensive result would squeeze all others into a few bars.",
    "With openEnd, a highest value equal to max means no upper limit. Leave the limit out of your query then.",
    "Give data all results that match the other filters, not only those inside the range. Else the gray bars disappear.",
    "With bars from a server, all bars have the same width, and step is that width. Else the count is only close.",
    "Search in onValueCommitted, not in onValueChange.",
    "It has its own label, range and count. Do not put it in a Field or write them again next to it.",
  ],
  related: ["slider", "histogram", "lens-slider", "filter-bar", "number-field"],
};
