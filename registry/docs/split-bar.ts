import type { ComponentDocs } from "./types";

export const splitBar: ComponentDocs = {
  name: "split-bar",
  whenToUse: ["Showing what a whole is made of in little height, such as costs, storage or time, with two to six parts.", "Parts of very different sizes. Even the smallest one can be seen, and the list says its number."],
  whenNotToUse: [
    "The whole itself is the main number and there is room for a ring. Use a donut chart.",
    "Comparing things that do not add up to a whole. Use a bar chart.",
    "One amount against a limit. Use a usage meter or a progress bar.",
    "Many parts, or parts inside parts. Use a treemap.",
  ],
  examples: [
    { title: "Build time by step", description: "Names stand in the bar where they fit, and all of them in the list. Point at either to find the other. With another time, the parts move to their new shares.", file: "examples/split-bar/basic.tsx" },
    { title: "Two years", description: "The parts move from the old shares to the new ones.", file: "examples/split-bar/change.tsx" },
    { title: "Thin", description: "For a card or a settings page. The numbers show when people point at a part.", file: "examples/split-bar/small.tsx" },
  ],
  parts: [
    {
      name: "SplitBar",
      props: [
        { name: "label", type: "string", description: "What the bar shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value }[]", description: "The parts, in the order to draw them. Parts of zero or less are left out." },
        { name: "size", type: "\"default\" | \"sm\"", default: "\"default\"", description: "sm is a thin bar with the names in a line below." },
        { name: "most", type: "number", default: "6", description: "The most parts to draw. With more, the smallest ones are added up as one last part." },
        { name: "names", type: "{ other, total }", default: "{ other: \"Other\", total: \"Total\" }", description: "The words for the added up parts and for the whole." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the amounts, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the bar and reads the first part." },
    { keys: "Arrow keys", action: "Move to the part before or after." },
    { keys: "Home / End", action: "Moves to the first or last part." },
    { keys: "Esc", action: "Shows all parts equally again." },
  ],
  accessibility: [
    "Screen readers say each part with its amount and share as people move through the bar. All of it is also in a hidden table.",
    "Parts differ by color, with gaps between them, and are in the same order as the list.",
    "The percents always add up to 100. A very small part reads \"<1%\", not \"0%\".",
  ],
  aiNotes: [
    "Pass the amounts, not the percents. The bar works out the shares.",
    "Pass all parts and let most add up the small ones. Do not add your own \"Other\" on top of that.",
    "Keep the order of the parts when the data changes, or the colors move to other names.",
    "Do not add a legend. The list below is one.",
    "donut-chart also exports a SplitBar, which is this one with size sm. Import from split-bar in new code.",
  ],
  related: ["donut-chart", "usage-meter", "bar-chart", "treemap"],
};
