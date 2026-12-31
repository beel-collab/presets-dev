import type { ComponentDocs } from "./types";

export const commandMenu: ComponentDocs = {
  name: "command-menu",
  whenToUse: ["An app with many pages and actions, for people who like the keyboard.", "One search for everything in the app."],
  whenNotToUse: [
    "A few actions for one thing. Use a dropdown menu.",
    "Choosing a value in a form. Use a combobox.",
    "The only way to reach something. Keep it in the page as well.",
  ],
  examples: [
    { title: "Commands", description: "Press ⌘K or Ctrl K. Try “thm”, or “dark” from the first page.", file: "examples/command-menu/basic.tsx" },
    { title: "Search on a server", description: "Your own results join the commands.", file: "examples/command-menu/server-search.tsx" },
  ],
  parts: [
    {
      name: "CommandMenu",
      description: "The window with the search and the list.",
      props: [
        { name: "groups", type: "CommandGroup[]", description: "Everything in the menu." },
        { name: "trigger", type: "ReactElement", description: "The element that opens it, such as a Button." },
        { name: "hotkey", type: "boolean", default: "true", description: "Opens it with ⌘K on a Mac and Ctrl K elsewhere." },
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
        { name: "placeholder", type: "string", default: '"Search or run a command"', description: "The text in the empty search." },
        { name: "recent", type: "string[]", description: "The ids of the last used items, newest first, when you save them. The first three show." },
        { name: "onRecentChange", type: "(ids: string[]) => void", description: "Called with the new list after people choose something." },
        { name: "onSearchChange", type: "(search: string) => void", description: "Called when people type, to search on your server." },
        { name: "loading", type: "boolean", default: "false", description: "Set it while your server searches." },
      ],
    },
    {
      name: "CommandGroup",
      description: "A type. One part of the list.",
      props: [
        { name: "title", type: "string", description: "The small heading. People can also search for it." },
        { name: "items", type: "CommandItem[]", description: "What is in it." },
        { name: "searched", type: "boolean", description: "Your server already searched these, so they show in the order you give them." },
      ],
    },
    {
      name: "CommandItem",
      description: "A type. One row.",
      props: [
        { name: "id", type: "string", description: "Unique in the whole menu." },
        { name: "title", type: "string", description: "What it does, such as “Invite people”." },
        { name: "onSelect", type: "() => void", description: "Called when people choose it. The menu closes." },
        { name: "groups", type: "CommandGroup[]", description: "Opens a page of its own instead of doing something." },
        { name: "icon", type: "ReactNode", description: "A small icon before the title." },
        { name: "hint", type: "string", description: "A few quiet words after the title." },
        { name: "keywords", type: "string", description: "Other words people may search for." },
        { name: "shortcut", type: "string", description: "Keys to show on the right, written as in Kbd: “mod+n” or “g i”." },
        { name: "checked", type: "boolean", description: "Shows a check, for the choice that is on now." },
      ],
    },
  ],
  keyboard: [
    { keys: "⌘K or Ctrl K", action: "Opens and closes the menu." },
    { keys: "Up and Down", action: "Move through the list, also from the last row to the first." },
    { keys: "Enter", action: "Runs the row, or opens its page." },
    { keys: "Backspace in an empty search", action: "Goes back one page." },
    { keys: "Esc", action: "Goes back one page, or closes the menu on the first one." },
  ],
  accessibility: [
    "The search is a combobox with a listbox. Focus stays in the search, and the current row is read out.",
    "The number of results, “Searching” and “Nothing found” are announced.",
    "Focus goes back to where it was when the menu closes.",
  ],
  aiNotes: [
    "Render one CommandMenu for the whole app, in the root layout. Two of them would both open with ⌘K.",
    "shortcut only shows the keys. It does not listen for them.",
    "To go to a page, call your router in onSelect.",
    "Recent items are forgotten on reload. Save them with recent and onRecentChange, for example in localStorage, and read them after the first render.",
    "For results from a server, put them in a group with searched: true, and set loading until the results for the latest search are there.",
    "Ids must be unique across all groups and pages.",
    "It installs two files: command-menu.tsx and command-search.ts, which does the matching.",
  ],
  related: ["combobox", "dropdown-menu", "kbd", "dialog"],
};
