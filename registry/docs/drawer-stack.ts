import type { ComponentDocs } from "./types";

export const drawerStack: ComponentDocs = {
  name: "drawer-stack",
  whenToUse: ["Settings or details with a level under them, such as a list of people and the role of one person.", "When people should see where they came from while they go deeper."],
  whenNotToUse: [
    "One page in a drawer. Use a drawer.",
    "Steps in a fixed order. Use a stepper or a step form.",
    "More than three levels. Give it a page of its own.",
  ],
  examples: [
    { title: "Basic", description: "Open the settings, then a person. Back goes one step.", file: "examples/drawer-stack/basic.tsx" },
    { title: "From the bottom", file: "examples/drawer-stack/bottom.tsx" },
  ],
  parts: [
    {
      name: "DrawerStack",
      props: [
        { name: "trigger", type: "ReactElement", description: "The button that opens it." },
        { name: "pages", type: "Record<string, { title, description?, content, footer? }>", description: "Every page, by its id. footer holds buttons that stay at the lower edge." },
        { name: "start", type: "string", description: "The id of the first page." },
        { name: "side", type: "\"right\" | \"left\" | \"bottom\"", default: "\"right\"", description: "Where it comes from. On phones it always comes from the bottom." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the first page opens and when all are closed." },
        { name: "className", type: "string", description: "For every page, such as its width." },
      ],
    },
    {
      name: "DrawerStackLink",
      description: "A row that opens another page.",
      props: [
        { name: "to", type: "string", description: "The id of the page to open." },
        { name: "value", type: "ReactNode", description: "What is set there now, such as \"4 people\"." },
      ],
    },
    { name: "useDrawerStack()", description: "Gives open(page), back() and close() to your own buttons inside a page." },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On a row, opens the page." },
    { keys: "Esc", action: "Goes one page back. On the first page, closes the drawer." },
    { keys: "Tab / Shift + Tab", action: "Moves inside the page in front." },
  ],
  accessibility: [
    "Each page is a dialog with its own title. The pages behind it cannot be reached.",
    "Back names the page it goes to.",
    "After Back, the focus is on the row that opened the page.",
    "On touch, swiping a page away also goes one step back.",
  ],
  aiNotes: [
    "Pages are not nested in your code. Put all of them side by side in pages, and link them with DrawerStackLink.",
    "useDrawerStack works only in a component that is rendered inside a page. Make a small component for the content that needs it.",
    "Keep what people change in state above the DrawerStack. A page forgets its own state when it closes.",
    "To go back after saving, call back() from useDrawerStack.",
    "The titles, Back and the X are there already. Do not add your own.",
  ],
  related: ["drawer", "dialog", "stepper"],
};
