import type { ComponentDocs } from "./types";

export const treeView: ComponentDocs = {
  name: "tree-view",
  whenToUse: ["Files, pages or categories inside each other.", "Something people open, close and look through often."],
  whenNotToUse: ["One level of links. Use a sidebar.", "Questions and answers. Use an accordion.", "Looking through data. Use a JSON viewer."],
  examples: [
    { title: "Basic", description: "Double-click a name, or press F2, to rename it.", file: "examples/tree-view/basic.tsx" },
    { title: "Loading on demand", description: "A folder asks for its children the first time it opens.", file: "examples/tree-view/loading.tsx" },
    { title: "A thousand items", file: "examples/tree-view/large.tsx" },
  ],
  parts: [
    {
      name: "TreeView",
      props: [
        { name: "label", type: "string", description: "What is in the tree, such as \"Files\". Needed for screen readers." },
        { name: "items", type: "{ id, name, children?, hasChildren?, icon? }[]", description: "The first level. children makes a folder. hasChildren makes a folder that loads later." },
        { name: "selected", type: "string", description: "The id of the selected item, when you control it." },
        { name: "defaultSelected", type: "string", description: "The id selected at first." },
        { name: "onSelect", type: "(item) => void", description: "Called when people choose an item, folders too." },
        { name: "expanded", type: "string[]", description: "The ids of the open folders, when you control them." },
        { name: "defaultExpanded", type: "string[]", description: "The ids open at first." },
        { name: "onExpandedChange", type: "(expanded: string[]) => void", description: "Called when a folder opens or closes." },
        { name: "loadChildren", type: "(item) => Promise<TreeItem[]>", description: "Gets the children of a folder with hasChildren, the first time it opens." },
        { name: "onRename", type: "(item, name) => void | Promise<void>", description: "Turns on renaming. When it fails, the old name comes back." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Moves to the row above or below." },
    { keys: "Right arrow", action: "Opens a folder. In an open folder, moves to its first item." },
    { keys: "Left arrow", action: "Closes a folder. Elsewhere, moves to the folder it is in." },
    { keys: "Home / End", action: "Moves to the first or last row." },
    { keys: "Letters", action: "Moves to the next name that starts with them." },
    { keys: "*", action: "Opens all folders at this level." },
    { keys: "Enter", action: "Selects the row. Opens or closes a folder." },
    { keys: "Space", action: "Selects the row." },
    { keys: "F2", action: "Renames. Enter saves, Esc cancels." },
  ],
  accessibility: [
    "Uses the tree pattern: one Tab stop, and every row says its level and place.",
    "Loading, failing to load and failing to rename are announced.",
    "When the focused row goes away, focus moves to the row in its place.",
  ],
  aiNotes: [
    "Ids must be unique in the whole tree, not only in one folder.",
    "A folder needs children, even an empty array, or hasChildren together with loadChildren. Anything else is a file.",
    "Loaded children are kept inside the tree. To load them again, give the tree a new key.",
    "onRename shows the new name at once. Save it on your server, and throw an error when that fails.",
    "On touch screens a double tap renames. Add a Rename button of your own if people need to find it.",
    "It selects one item at a time. There are no checkboxes and no dragging.",
    "For a long tree, set a height with className, such as h-80. It scrolls inside.",
  ],
  related: ["sidebar", "accordion", "json-viewer", "nested-table", "file-browser", "docs-sidebar"],
};
