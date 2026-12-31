import type { ComponentDocs } from "./types";

export const layoutSwitch: ComponentDocs = {
  name: "layout-switch",
  whenToUse: ["One collection that people look at in different ways: pictures to find something, a board to see what is stuck, a table to compare numbers."],
  whenNotToUse: [
    "Only the small control with a few options. Use the segmented control.",
    "Work that people drag from column to column all day. Use the kanban screen.",
    "Many rows with filters, pages and columns to hide. Use the data table.",
    "Products for customers to browse. Use the product list.",
  ],
  examples: [
    {
      title: "Layout switch",
      description: "Choose a few posters, scroll a little, then switch. Every picture flies to its new place, and you stay where you were.",
      file: "examples/layout-switch/basic.tsx",
    },
  ],
  parts: [
    {
      name: "LayoutSwitch",
      props: [
        { name: "posters", type: "Poster[]", description: "The items, the same for all layouts. picture is any image, shown 3 wide and 4 high." },
        { name: "title", type: "string", default: "\"Posters\"", description: "The heading." },
        { name: "defaultLayout", type: "\"list\" | \"grid\" | \"board\" | \"table\"", default: "\"list\"", description: "What this person chose the last time. Read it on the server with readLayout." },
        { name: "onLayoutChange", type: "(layout: Layout) => void", default: "saveLayout", description: "Remembers the choice. saveLayout writes a cookie." },
        { name: "onStageChange", type: "(ids: string[], stage: Stage) => Promise<unknown>", description: "Saves a new stage. Throw when it did not work: the posters go back and a message shows." },
        { name: "hrefOf", type: "(poster: Poster) => string", description: "The address of one item." },
        { name: "className", type: "string", description: "Changes the look of the outer box, such as its height." },
      ],
    },
    { name: "useLayoutMove", description: "In layout-switch-move.ts. Moves the items and keeps the place, for any markup: data-item on an item, the same data-part names in every layout, data-enter on what only one layout has." },
  ],
  keyboard: [
    { keys: "← → in the switch", action: "Shows the next or previous layout." },
    { keys: "Space on a checkbox", action: "Chooses the item. With a click and Shift, everything between." },
    { keys: "Enter on a stage", action: "Opens the four stages. On the board, the card then goes to the other column and keeps the focus." },
    { keys: "Enter on a column name", action: "Sorts by it. The other layouts follow the same order." },
  ],
  accessibility: [
    "The switch is a group of radio buttons, so screen readers hear the name and which one is on.",
    "Each layout has its real structure: lists, a list for each stage, or a table with column names.",
    "A stage is a word and a circle that fills up, not only a color.",
    "With reduced motion, nothing flies. The place and the chosen items stay the same.",
  ],
  aiNotes: [
    "For other items than posters, change Poster and stages in layout-switch-parts.tsx and the four views in layout-switch-views.tsx. Keep data-item and the same data-part names in every view, or the parts fade instead of fly.",
    "The part named picture also grows and shrinks, so it needs the same shape in all layouts. The others only move.",
    "Call remember(\"layout\") right before the layout changes, and remember(\"order\") right before items change their place, such as after sorting.",
    "Remember the choice for each person: in the page, pass defaultLayout={readLayout(await cookies())}. A cookie stays on one device. To follow people, write it to the account in saveLayout.",
    "Do not read localStorage for the first layout. The server cannot see it, so the page would jump.",
    "The items scroll inside the box, so give it a height with className. The place is kept inside of this box, not for a page that scrolls.",
    "All items are in the page, which is fine for some hundreds. For more, load pages from the server, with the same sort for all layouts.",
    "A failed save shows a message, so add <Toaster /> from components/presets/toast once in the root layout.",
  ],
  related: ["segmented-control", "data-table", "kanban", "product-list", "bulk-actions", "file-browser"],
};
