import type { ComponentDocs } from "./types";

export const revenueExplorer: ComponentDocs = {
  name: "revenue-explorer",
  whenToUse: ["Answering where the money comes from, step by step: which product, then which country, then which kind of customer.", "One amount that can be split in two to five ways, compared with an earlier time."],
  whenNotToUse: [
    "How a number moved from day to day. Use the metric explorer.",
    "Why a month is better or worse than the one before. Use revenue changes.",
    "One fixed tree of parts, such as folders on a disk. Use a treemap.",
    "People who want to put several splits side by side in one table. Use the pivot table.",
  ],
  examples: [
    {
      title: "Revenue explorer",
      description: "Press a part of the bar or a row to open it. The bars above stay, so you can go sideways to another part or back up.",
      file: "examples/revenue-explorer/basic.tsx",
    },
  ],
  parts: [
    {
      name: "RevenueExplorer",
      props: [
        { name: "rows", type: "RevenueRow[]", description: 'Leave it out while you load. One row for each combination: from says where the money comes from, such as { Product: "Hosting", Country: "Denmark" }, and amounts has one number for each period.' },
        { name: "periods", type: "string[]", description: "Leave it out while you load. The names of the times. The first is what the numbers are about, the others are the ones people can compare with." },
        { name: "splits", type: "string[]", default: "the names in the first row", description: "How the money can be split, in the order in which people go down." },
        { name: "title", type: "string", default: '"All revenue"', description: "The name of the whole, at the start of the path." },
        { name: "start", type: "Step[]", default: "the whole", description: 'The parts that are open at first, such as [{ by: "Product", name: "Hosting" }].' },
        { name: "format", type: "Intl.NumberFormatOptions", default: "whole euros", description: "How to write the money." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when rows or periods are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the numbers." },
      ],
    },
    { name: "levelOf", description: "In revenue-explorer-sums.ts. Adds up the rows of one level. The parts and the whole come from the same rows, so they always match." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the path, the comparison, the other parts of the bars further up, the split and the rows." },
    { keys: "Enter", action: "On a row: opens it. On a name in the path: goes back up to it." },
    { keys: "Escape", action: "Goes one level up, to the row people came from." },
    { keys: "Arrow left and right", action: "In the split: chooses another way to split." },
  ],
  accessibility: [
    "After opening a part, the focus goes to the title of the list, which says what is split now and how much it is. After going up, it goes to the row of the part people came out of.",
    "The parts of the last bar can be pressed, but are not in the Tab order, because the rows below do the same.",
    "Every part has its name and number in the list. Color only helps to find it in the bar.",
    "With reduced motion the next bar is there at once.",
  ],
  aiNotes: [
    "Without start people begin with the whole. Pass it only when one part is what they came for.",
    "amounts must have the same order and length as periods, and the first one is the time people look at. With only one period, there is nothing to compare: pass a second one.",
    "Amounts must be zero or more. Take refunds off the row they belong to. A part below zero has no size in a bar.",
    "Send rows that are already added up on the server, one for each combination. Hundreds are fine, single orders are not.",
    "The keys in from are also the names people read, such as Product. Use the same keys in every row. A row without one is counted under Not known.",
    "A finished time has to be compared with a finished one. Do not compare half of this month with all of last month.",
    "A bar shows at most six pieces. The smaller parts are together in one gray piece, and all of them are in the list.",
    "The path is not in the address of the page. If people share views, keep steps and split in your router.",
  ],
  related: ["metric-explorer", "revenue-changes", "treemap", "pivot-table", "donut-chart"],
};
