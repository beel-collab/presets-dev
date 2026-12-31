import type { ComponentDocs } from "./types";

export const scatterChart: ComponentDocs = {
  name: "scatter-chart",
  whenToUse: [
    "Seeing how two numbers belong together, such as price and rating, for many things at once.",
    "Finding the odd ones, such as a page with many visits that helps nobody.",
    "Following two numbers through time with a trail.",
  ],
  whenNotToUse: [
    "One number that changes over time. Use a line chart.",
    "Comparing one number between a few things. Use a bar chart.",
    "One number for each of many things. Use a beeswarm chart.",
  ],
  examples: [
    { title: "Help articles", description: "Each point is one article. The names stand beside the ones that matter, and pointing near any other shows it.", file: "examples/scatter-chart/basic.tsx" },
    { title: "Size as a third number", description: "The area of a point says how much.", file: "examples/scatter-chart/sizes.tsx" },
    { title: "A trail through time", description: "The way is drawn once, month by month. The line gets stronger towards the newest one.", file: "examples/scatter-chart/trail.tsx" },
  ],
  parts: [
    {
      name: "ScatterChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, x, y, group?, size?, named? }[]", description: "The points. named writes the name beside the point." },
        { name: "names", type: "{ x, y, size? }", description: "What the two scales measure, and what the size of a point means." },
        { name: "groups", type: "string[]", description: "All groups, in the order of their colors. Give it when you filter the data, so a group keeps its color." },
        { name: "trail", type: "boolean", default: "false", description: "Joins the points of each group in the order of the data." },
        { name: "run", type: "number", description: "Draws the trail once when it comes into view, and again each time this number goes up. Start with 1. Without it the trail is just there." },
        { name: "lines", type: "{ x? or y?, label }[]", description: "Lines to compare with, such as a goal." },
        { name: "format", type: "{ x?, y?, size? }", description: "How to write each number, with the options of Intl.NumberFormat." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-96. It starts at h-80." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to each group, then to the chart." },
    { keys: "Enter / Space", action: "Hides or shows a group." },
    { keys: "Left / Right arrow", action: "Moves to the next point on that side. In a trail, to the point before or after." },
    { keys: "Home / End", action: "Moves to the first or last point." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say the name and the numbers of each point. All numbers are also in a hidden table.",
    "Groups differ by shape, not only by color.",
  ],
  aiNotes: [
    "run only works together with trail. It never repeats by itself, so offer a Replay button. People who want less movement see the whole trail at once.",
    "Set named only on the few points people should talk about. A name that would cover another one is left out.",
    "The scales do not start at zero. They fit the data, because the place of a point matters here and not its length.",
    "size needs names.size too, or people cannot know what it means.",
    "With trail, sort the data by time, oldest first. The first and last point get their names by themselves.",
    "format is an object of three objects: format={{ y: { style: \"percent\" } }}, not one format for all.",
    "Above about 500 points, add them up first or show a part. More points hide each other.",
  ],
  related: ["beeswarm-chart", "line-chart", "bar-chart", "histogram"],
};
