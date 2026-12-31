import type { ComponentDocs } from "./types";

export const transferList: ComponentDocs = {
  name: "transfer-list",
  whenToUse: [
    "People choose several things from a long list, and want to see all of them at once.",
    "The order of what they chose matters, such as the columns of a file or who is called first.",
  ],
  whenNotToUse: [
    "There is little room, or the order does not matter. Use a multi-select.",
    "Fewer than eight things. Use a checkbox group.",
    "The list is the same for everybody and only the order changes. Use a sortable list.",
  ],
  examples: [
    { title: "Columns of a file", description: "Search for a word and add all matches. The order number always stays.", file: "examples/transfer-list/basic.tsx" },
    { title: "People, with a limit", description: "Four people at most. The first one is called first.", file: "examples/transfer-list/people.tsx" },
  ],
  parts: [
    {
      name: "TransferList",
      props: [
        { name: "items", type: "{ value, label, description?, icon?, group?, disabled? }[]", description: "Everything people can choose. disabled keeps an item as it is, chosen or not." },
        { name: "value / defaultValue", type: "string[]", description: "What is chosen, in its order." },
        { name: "onValueChange", type: "(value: string[]) => void", description: "Called when people choose, remove or move something." },
        { name: "label", type: "string", description: "The name of the list on the left, such as \"All columns\"." },
        { name: "chosenLabel", type: "string", description: "The name of the list on the right, such as \"In the file\"." },
        { name: "searchPlaceholder", type: "string", default: "\"Search\"", description: "Also the name of the search for screen readers." },
        { name: "sortable", type: "boolean", default: "true", description: "Adds a handle to put what is chosen in order." },
        { name: "max", type: "number", description: "How many people can choose. The other rows are then blocked. “Add all” is only there when everything fits." },
        { name: "empty", type: "ReactNode", default: "\"Nothing chosen yet.\"", description: "Shown on the right while nothing is chosen." },
        { name: "name", type: "string", description: "The form gets every chosen value under this name, in order." },
        { name: "className", type: "string", description: "Goes on the outer box. The lists are 24rem high and scroll." },
      ],
    },
  ],
  keyboard: [
    { keys: "Type", action: "In the search: shows what matches." },
    { keys: "Up / Down arrow", action: "In the search: moves through the list on the left." },
    { keys: "Enter", action: "Chooses the highlighted row, or takes it back." },
    { keys: "Escape", action: "Clears the search." },
    { keys: "Space, then Up / Down arrow", action: "On a handle: picks the row up and moves it. Space puts it down." },
  ],
  accessibility: [
    "What people chose stays in the left list with a check mark, so nothing jumps away while they read.",
    "After a row is removed, focus goes to the next one.",
    "The number of chosen things and the new place of a row are read out.",
    "Under 36rem it shows one list at a time, with a switch above and the number of chosen things in it.",
  ],
  aiNotes: [
    "The value is in the order people chose. Do not sort it, and save it as a list, not as a set.",
    "A value that is not in items is not shown, but it stays in the value. Keep old items in the list, or take them out of the value.",
    "Give each value once. Two items with the same value break the check marks.",
    "Everything in items is in the page. For thousands of rows, use a multi-select with search on your server.",
    "disabled items that are in the value cannot be removed, also not with Clear. Use this for things that must stay.",
  ],
  related: ["multi-select", "sortable-list", "checkbox", "combobox", "repeat-fields"],
};
