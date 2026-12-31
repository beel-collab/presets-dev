import type { ComponentDocs } from "./types";

export const sankeyChart: ComponentDocs = {
  name: "sankey-chart",
  whenToUse: ["Showing where an amount comes from and where it goes, over two to five stages.", "Money, energy, visits or people that split up and come together again."],
  whenNotToUse: ["One way with steps in a row. Use a funnel chart.", "Parts of one whole without stages. Use a donut chart or a treemap.", "More than about 20 places. Add the small ones up first, or use a table."],
  examples: [
    { title: "Where the money goes", description: "Small dots show once which way the money goes. Point at a place or a ribbon to see everything that leads to it and comes from it.", file: "examples/sankey-chart/money.tsx" },
    { title: "Ways through a site", description: "Ribbons can skip a stage. With other numbers, everything moves to its new place.", file: "examples/sankey-chart/visits.tsx" },
  ],
  parts: [
    {
      name: "SankeyChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "links", type: "{ from, to, value }[]", description: "How much goes from one place to the next. Places with the same name are the same place." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the amounts. Short ones fit best, such as { notation: \"compact\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "run", type: "number", description: "Small dots move along the chart once when it comes into view, and again each time this number goes up. Start with 1. Without it nothing moves." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and reads the first place." },
    { keys: "Arrow keys", action: "Move to the place before or after, stage by stage." },
    { keys: "Home / End", action: "Moves to the first or last place." },
    { keys: "Esc", action: "Shows everything again." },
  ],
  accessibility: ["Screen readers say each place with everything that comes in and goes out. A hidden table lists every ribbon with its amount and share.", "Names and amounts are always visible text beside their place."],
  aiNotes: [
    "The dots of run are only there to show the direction. They never repeat by themselves, so offer a Replay button, and people who want less movement do not get them.",
    "What comes into a place should match what goes out, except at the ends. The chart does not check this. When less goes out, the number box says how much ends there.",
    "Names are the identity. Two different places need two different names, such as \"Closed the page\" and \"Closed the shop\".",
    "Links must go forward. A link that leads back to an earlier place cannot be drawn and is left out of the chart and the table.",
    "The height comes from the number of places. Do not set it with className.",
    "On small screens the ribbons go down the page. Only when one stage has more names than fit side by side, it scrolls sideways.",
  ],
  related: ["funnel-chart", "treemap", "donut-chart"],
};
