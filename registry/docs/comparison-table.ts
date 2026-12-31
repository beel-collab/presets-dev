import type { ComponentDocs } from "./types";

export const comparisonTable: ComponentDocs = {
  name: "comparison-table",
  whenToUse: ["Helping people choose between you and two or three others.", "Comparing with what people do today, such as a spreadsheet."],
  whenNotToUse: ["Comparing your own plans. Use the pricing block, or a plan matrix for every feature.", "Showing your data in rows. Use the table component.", "More than four columns. Leave the least known ones out."],
  examples: [{ title: "Comparison table", description: "On a phone, choose who to compare with in the header, and hide what is the same.", file: "examples/comparison-table/basic.tsx" }],
  parts: [
    {
      name: "ComparisonTable",
      props: [
        { name: "title", type: "string", description: "The heading." },
        { name: "text", type: "ReactNode", description: "What you are best at, and where others are better." },
        { name: "names", type: "string[]", description: "You first, then two or three others." },
        { name: "groups", type: "ComparisonGroup[]", description: "Each has a title and rows: { label, values }. values has one entry for each name, in the same order: true and false for yes and no, text for everything else." },
        { name: "source", type: "string", description: "Where the facts are from, and when you checked them." },
        { name: "action", type: "{ label, href }", description: "What people do next. The button is left out without it." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "On a phone, moves to the switch and to the choice in the header. Then to the button." },
    { keys: "Space", action: "Turns the switch on or off." },
  ],
  accessibility: [
    "It is a real table with row and column headers, also on a phone.",
    "Check marks and dashes are read as Yes and No.",
    "Turning on the switch is announced. Hidden rows are skipped by screen readers.",
  ],
  aiNotes: [
    "You are the first name in the list. That column is always shown.",
    "Every row needs exactly as many values as there are names.",
    "Check every claim about others and write the date in source. Include one or two rows where others are better.",
    "The header sticks to the top of the page. Under a sticky site header, set the CSS variable --header-height on a parent to the height of that header.",
    "Do not put the block in a parent with overflow hidden or auto, because then the header cannot stick. Use overflow-clip.",
    "Values are the same only when they are written the same. Write No limit everywhere, not Unlimited in one place.",
    "The others in the example are made up. Name real ones only with facts you have checked.",
  ],
  related: ["pricing", "table", "features", "plan-matrix"],
};
