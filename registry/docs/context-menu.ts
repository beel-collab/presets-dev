import type { ComponentDocs } from "./types";

export const contextMenu: ComponentDocs = {
  name: "context-menu",
  whenToUse: [
    "Faster access to actions for a row, a card, a file or a spot on a canvas.",
    "Tools people use all day, where a right click is a habit.",
  ],
  whenNotToUse: [
    "As the only way to reach an action. Many people never right click. Also show a button or a dropdown menu.",
    "On plain text and links. People need the menu of the browser there.",
  ],
  examples: [
    { title: "Basic", description: "Right click a task, or press and hold it on a phone.", file: "examples/context-menu/basic.tsx" },
    { title: "Also behind a button", description: "The same items in a dropdown menu.", file: "examples/context-menu/with-button.tsx" },
  ],
  parts: [
    {
      name: "ContextMenu",
      description: "Holds the area and its menu. Use one for each row or card.",
      props: [
        { name: "onOpenChange", type: "(open) => void", description: "Called when it opens or closes." },
        { name: "disabled", type: "boolean", default: "false", description: "Shows the menu of the browser again." },
      ],
    },
    {
      name: "ContextMenuTrigger",
      description: "The area people right click or press and hold. It has data-popup-open while its menu is open.",
      props: [{ name: "render", type: "ReactElement", description: "Another element than a div, such as a table row." }],
    },
    { name: "ContextMenuContent", description: "The menu. It opens where the pointer is." },
    {
      name: "ContextMenuItem",
      description: "One action.",
      props: [
        { name: "onClick", type: "(event) => void", description: "Does the action. The menu then closes." },
        { name: "variant", type: '"default" | "destructive"', default: '"default"', description: "Use destructive for deleting." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the action." },
      ],
    },
    {
      name: "ContextMenuSub",
      description: "An item that opens more items next to it.",
      props: [
        { name: "label", type: "ReactNode", description: "The words on the item." },
        { name: "children", type: "ReactNode", description: "The items inside." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks it." },
      ],
    },
    {
      name: "ContextMenuCheckbox",
      description: "An item that turns something on or off. The menu stays open.",
      props: [
        { name: "checked", type: "boolean", description: "Whether it is on, when you control it." },
        { name: "onCheckedChange", type: "(checked) => void", description: "Called when it changes." },
      ],
    },
    { name: "ContextMenuLink", description: "An item that goes to another page.", props: [{ name: "href", type: "string", description: "The address." }] },
    { name: "ContextMenuShortcut", description: "The keys for an action, at the right. Only text." },
    { name: "ContextMenuGroup", description: "A set of related items." },
    { name: "ContextMenuLabel", description: "The name of the group. Goes inside ContextMenuGroup." },
    { name: "ContextMenuSeparator", description: "A line between groups of items." },
  ],
  keyboard: [
    { keys: "Menu key or Shift + F10", action: "Opens the menu of the focused element, where the keyboard has this." },
    { keys: "Up / Down arrow", action: "Moves between items." },
    { keys: "Right / Left arrow", action: "Opens and closes a submenu." },
    { keys: "A letter", action: "Jumps to an item that starts with it." },
    { keys: "Enter", action: "Does the action." },
    { keys: "Esc", action: "Closes the menu and goes back." },
  ],
  accessibility: [
    "Screen readers hear a menu and its items, but not that an element has one. So the same actions need a visible button too.",
    "On a phone, press and hold for half a second. Scrolling does not open it.",
    "The area is not a tab stop by itself. Add tabIndex={0} if nothing inside it can be focused.",
  ],
  aiNotes: [
    "Never put an action only here. Show it as a button too, or put the same items in a dropdown menu. ContextMenuItem and the other items work inside DropdownMenuContent.",
    "ContextMenuShortcut only shows text. Listen for the keys yourself, and write Ctrl instead of ⌘ for people on Windows.",
    "Mark what the menu is about: add data-popup-open:bg-accent, or a border, to ContextMenuTrigger.",
    'ContextMenuTrigger is a div. In a table, use render={<TableRow />} on it, or the table breaks.',
    "Use onClick on items, not onSelect. Put destructive items last, after a ContextMenuSeparator.",
    "Keep submenus one level deep, and never put a common action in one.",
  ],
  related: ["dropdown-menu", "table", "confirm-button"],
};
