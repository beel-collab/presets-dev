import type { ComponentDocs } from "./types";

export const filterBar: ComponentDocs = {
  name: "filter-bar",
  whenToUse: ["A list or a table with several details people narrow it down by, such as status, owner, amount and date.", "Filters that people combine, change and take away one by one."],
  whenNotToUse: ["One detail with a few options. Use a chip group.", "Finding one thing by its name. Use a search field.", "Actions and pages. Use a command menu."],
  examples: [
    { title: "Basic", description: "Press “Add” and type “owen” or “paid”. It searches the values too.", file: "examples/filter-bar/basic.tsx" },
    { title: "Before the first filter", file: "examples/filter-bar/empty.tsx" },
  ],
  parts: [
    {
      name: "FilterBar",
      props: [
        { name: "fields", type: "{ id, label, type, options?, unit? }[]", description: 'What people can filter by. type is "options", "text", "number" or "date". options are { value, label, icon? }.' },
        { name: "value", type: "Filter[]", description: "The filters, when you control them." },
        { name: "defaultValue", type: "Filter[]", default: "[]", description: "The filters at the start." },
        { name: "onValueChange", type: "(value: Filter[]) => void", description: "Called with all filters after each change." },
        { name: "locale", type: "string", default: '"en-US"', description: "How to write days and numbers." },
        { name: "children", type: "ReactNode", description: "Goes at the end of the row, such as the number of results." },
        { name: "aria-label", type: "string", default: '"Filters"', description: "What the bar filters." },
      ],
    },
    {
      name: "matchesFilters(filters, getValue)",
      description: "From filter-match. Says if one thing passes all filters. getValue gets the id of a field and returns the value. It has no React in it, so it works on a server.",
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the parts of each filter, then to “Add” and “Clear”." },
    { keys: "Backspace or Delete", action: "On a filter: takes it away." },
    { keys: "Up / Down arrow", action: "Move in the list of filters and in its options." },
    { keys: "Enter", action: "Chooses the marked row, or adds the typed value." },
    { keys: "Space", action: "Turns an option on or off. The list stays open." },
    { keys: "Esc", action: "Closes the list and goes back to its button." },
  ],
  accessibility: [
    "Each filter is a group that reads as a sentence, such as “Status is Open or Late”.",
    "After taking one away the focus goes to the next filter, or to “Add”.",
    "Options have a check, not only a color.",
  ],
  aiNotes: [
    "It only keeps the filters. Use matchesFilters for a list in the browser, or turn the filters into a query on your server.",
    "A filter is { field, operator, value }. For options, value is always an array of ids. For a date it is “YYYY-MM-DD”.",
    "The operators are is, is-not, contains, at-least, at-most, from and until. Each field can have one filter per operator, so a range is two filters.",
    "All filters must be true at the same time. Several options in one filter mean any of them.",
    "Several values on one thing, such as labels, work: return an array from getValue.",
    "Put the number of results in children with role=\"status\", as the first example does.",
    "Keep the filters in the address of the page, so people can share the list. It does not do that itself.",
  ],
  related: ["chip-group", "search-field", "table", "command-menu", "data-grid", "data-table"],
};
