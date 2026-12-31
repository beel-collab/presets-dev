import type { ComponentDocs } from "./types";

export const chordChart: ComponentDocs = {
  name: "chord-chart",
  whenToUse: ["Showing how much goes back and forth between three to about eight groups, such as teams, tools or pages.", "People want to look at one group and see all its partners."],
  whenNotToUse: ["Things that go one way through steps. Use the sankey chart.", "More than about eight groups. The bands become a knot, so use a table.", "Comparing exact amounts. The numbers in the table beside it are better for that."],
  examples: [
    { title: "Events between tools", description: "Tools of one kind share a color. Point at one, or press it to keep it.", file: "examples/chord-chart/basic.tsx" },
    { title: "One group in focus", description: "The table then shows what it shares with each of the others.", file: "examples/chord-chart/all.tsx" },
  ],
  parts: [
    {
      name: "ChordChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "links", type: "{ from, to, value }[]", description: "How much goes from one group to another. The groups come from the names." },
        { name: "order", type: "string[]", description: "The order of the groups around the circle. Without it, they come in the order of the links." },
        { name: "details", type: "Record<string, { kind?: string; icon?: ReactNode }>", description: "More about a group, by its name. Groups of one kind share a color, and the kinds stand below the chart. icon shows in the table." },
        { name: "defaultFocus", type: "string", description: "The group that is in focus at the start." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "names", type: "{ group?, out?, in?, from?, to?, amount?, with? }", description: "Your own words, such as \"Asked\" and \"Was asked\". with is a function that gets the group in focus." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the groups in the table." },
    { keys: "Enter / Space", action: "Puts the group in focus, or shows all again." },
    { keys: "Esc", action: "Shows all groups again." },
  ],
  accessibility: ["The table beside the circle is a real one, and the group in focus is a pressed button in it.", "The names stand around the circle, so nobody has to match colors.", "A hidden table has every link with its amount."],
  aiNotes: [
    "Give both directions as two links. A band is as wide as both together, and has the color of the group that sends more.",
    "Links from a group to itself are left out.",
    "Pass order when the data can change, so the groups keep their place and color.",
    "Set defaultFocus to the group that your title talks about. All bands at once are hard to read.",
    "There are six colors. With more than four groups, give them two or three kinds in details, so the chart stays calm.",
  ],
  related: ["sankey-chart", "donut-chart", "bar-chart"],
};
