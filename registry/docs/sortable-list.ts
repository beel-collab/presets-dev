import type { ComponentDocs } from "./types";

export const sortableList: ComponentDocs = {
  name: "sortable-list",
  whenToUse: ["People decide the order, such as tasks by importance or steps in a plan."],
  whenNotToUse: ["The order comes from the data, such as a date. Use a table with sorting.", "Items inside other items. Use a tree view.", "Moving items between lists. This is one list."],
  examples: [
    { title: "Basic", description: "Drag a handle. Or focus it, press Space and use the arrow keys.", file: "examples/sortable-list/basic.tsx" },
    { title: "In a box that scrolls", description: "It scrolls when you drag near the edge.", file: "examples/sortable-list/scrolling.tsx" },
  ],
  parts: [
    {
      name: "SortableList",
      props: [
        { name: "label", type: "string", description: "What is in the list. Needed for screen readers." },
        { name: "items", type: "{ id, name, ... }[]", description: "The items in their order. They may have more fields for you to show." },
        { name: "onItemsChange", type: "(items) => void", description: "Gives all items in the new order, once, when people put one down." },
        { name: "children", type: "(item, index) => ReactNode", description: "What is in a row, next to the handle." },
      ],
    },
  ],
  keyboard: [
    { keys: "Space or Enter", action: "Picks the item up, or puts it down." },
    { keys: "Up / Down arrow", action: "Moves it by one place." },
    { keys: "Home / End", action: "Moves it to the start or the end." },
    { keys: "Esc", action: "Puts it back where it was. Also while dragging." },
    { keys: "Tab", action: "Puts it down and goes on." },
  ],
  accessibility: [
    "Picking up, moving, putting down and canceling are announced with the place, such as 3 of 5.",
    "Focus stays on the handle after a move.",
    "On touch screens, only the handle drags. The rest of the row scrolls the page.",
  ],
  aiNotes: [
    "Every item needs a steady id and a name. The name is only for screen readers, so show it yourself in children.",
    "Set the new items in onItemsChange right away. If you wait for the server first, the row jumps back until it answers.",
    "It does not save anything. Send the new order to your server, and set the old items again when that fails.",
    "The function in children gets the item and its index. The index is the last saved place and does not change during a drag.",
    "Rows may have buttons and links in them. Do not put the whole row in a link.",
    "Do not install a drag and drop package for one list.",
  ],
  related: ["table", "tree-view", "checkbox"],
};
