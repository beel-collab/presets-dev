import type { ComponentDocs } from "./types";

export const streamChart: ComponentDocs = {
  name: "stream-chart",
  whenToUse: [
    "Showing how a mix changes over a long time, when the shape matters more than exact numbers.",
    "Three to six parts that come and go, such as topics by season.",
  ],
  whenNotToUse: [
    "People must read the total from a scale. Use a stacked area chart.",
    "One or two series, or fewer than about ten moments. Use a line chart or a bar chart.",
    "Some numbers are missing. Use an area chart, which shows the gap.",
  ],
  examples: [
    { title: "Three years of questions", description: "Press a layer or its name. It moves to the ground line and gets a scale.", file: "examples/stream-chart/basic.tsx" },
    { title: "One in focus from the start", file: "examples/stream-chart/focus.tsx" },
  ],
  parts: [
    {
      name: "StreamChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, values }[]", description: "The moments, oldest first. values has one number for each layer." },
        { name: "series", type: "string[]", description: "The names of the layers from top to bottom, in the same order as the numbers." },
        { name: "defaultFocus", type: "string", description: "The layer that is in focus first." },
        { name: "onFocusChange", type: "(series: string | undefined) => void", description: "Called when people bring a layer into focus, or leave it." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-96. It starts at h-80." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to each name, then to the chart." },
    { keys: "Enter / Space", action: "On a name: brings the layer into focus, or leaves it." },
    { keys: "Left / Right arrow", action: "Moves to the moment before or after." },
    { keys: "Home / End", action: "Moves to the first or last moment." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say every number and the total of each moment. All numbers are also in a hidden table.",
    "The names stand beside the ends of the layers, or on small screens inside them where they fit, so people do not need the colors.",
  ],
  aiNotes: [
    "There is no scale until a layer is in focus, because in a stream only the thickness means something. The last amount of each layer stands at its end.",
    "Put the calmest layer first or last, and the ones with large bumps at the outside. The others then stay smoother.",
    "Give at most six layers. Add small ones up as \"Other\" first.",
    "Negative numbers are drawn as 0. Use a bar chart for them.",
    "values must have the same order and length as series.",
  ],
  related: ["area-chart", "line-chart", "bar-chart"],
};
