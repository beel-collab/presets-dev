import type { ComponentDocs } from "./types";

export const combobox: ComponentDocs = {
  name: "combobox",
  whenToUse: [
    "Choosing one option from a long list that people can search, such as a country or a customer.",
    "Finding one record on your server while people type, such as a person, and creating it when it is not there yet.",
  ],
  whenNotToUse: [
    "Fewer than about ten options. Use a select or a radio group.",
    "Free text that may not be in the list. Use an input.",
    "Searching a page or a table. Use a search field.",
  ],
  examples: [
    { title: "City", file: "examples/combobox/basic.tsx" },
    { title: "People from a server", description: "It asks while people type. Before that it shows a few suggestions.", file: "examples/combobox/server.tsx" },
    { title: "Groups", file: "examples/combobox/groups.tsx" },
    { title: "Required", file: "examples/combobox/required.tsx" },
    { title: "Disabled", file: "examples/combobox/disabled.tsx" },
  ],
  parts: [
    {
      name: "Combobox",
      description: "Holds everything and keeps the value.",
      props: [
        { name: "items", type: "string[] or { value, label }[]", description: "All options. It filters them as people type." },
        { name: "search", type: "(text, signal) => Promise<item[]>", description: "Asks your server while people type. `items` are then the options before typing, such as recent ones." },
        { name: "minLetters", type: "number", default: "1", description: "With search: how many letters it takes to ask. With 0 it also asks when the list opens." },
        { name: "onCreate", type: "(name) => item or Promise<item>", description: "Adds “Create …” when no option has the typed name. Save it and return the new item. It is chosen then." },
        { name: "defaultValue", type: "an item", description: "The option chosen first." },
        { name: "value", type: "an item or null", description: "The chosen option, when you control it." },
        { name: "onValueChange", type: "(item) => void", description: "Called with the chosen item, or null when cleared." },
        { name: "required", type: "boolean", default: "false", description: "An option must be chosen to submit the form." },
        { name: "autoHighlight", type: "boolean", default: "true", description: "Highlights the first match, so Enter picks it." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the whole field." },
        { name: "...props", type: "Base UI Combobox.Root props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "ComboboxInput",
      description: "The box people type in, with its clear and open buttons.",
      props: [
        { name: "placeholder", type: "string", description: "Shown when the box is empty." },
      ],
    },
    {
      name: "ComboboxContent",
      description: "The list that opens. Its child is a function that returns a ComboboxItem for each option.",
      props: [
        { name: "empty", type: "ReactNode", default: "\"No matches.\"", description: "Shown when nothing matches." },
        { name: "hint", type: "ReactNode", default: "\"Type to search.\"", description: "With search: shown before typing when there are no items." },
      ],
    },
    {
      name: "ComboboxItem",
      description: "One option.",
      props: [
        { name: "value", type: "an item", description: "The item from the list." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the option." },
      ],
    },
    {
      name: "ComboboxGroup",
      description: "A set of related options.",
      props: [
        { name: "items", type: "item[]", description: "The options in this group." },
      ],
    },
    {
      name: "ComboboxGroupLabel",
      description: "The name of the group. Goes inside ComboboxGroup.",
    },
    {
      name: "ComboboxCollection",
      description: "Lists the options inside a ComboboxGroup. Its child is a function, like in ComboboxContent.",
    },
  ],
  keyboard: [
    { keys: "Typing", action: "Opens the list and filters it." },
    { keys: "Up / Down arrow", action: "Opens the list, then moves between options." },
    { keys: "Enter", action: "Picks the highlighted option, “Create …” or “Try again”. While a search runs, it only picks an option that has the typed text in it." },
    { keys: "Esc", action: "Closes the list. When it is closed, clears the choice." },
  ],
  accessibility: [
    "Screen readers hear the highlighted option while focus stays in the box.",
    "The “No matches” message is read out.",
    "With search, what is going on is read out once, after a short pause: searching, how many results, or what went wrong.",
    "The chosen option has a check mark as well as a color.",
  ],
  aiNotes: [
    "Use it in a file with \"use client\", because ComboboxContent takes a function.",
    "value and onValueChange use the whole item, not its id. Save item.value yourself. A form sends item.value for you.",
    "Label it with a FieldLabel, or an aria-label on ComboboxInput.",
    "People can only pick from the list. What they type is not kept if it does not match. Use onCreate to let them add to it.",
    "search waits for a pause in typing, stops old requests and ignores late answers. Do not add your own debounce. Pass the signal to fetch, and throw when response.ok is false.",
    "When search or onCreate throws new Error(\"...\"), people see that message in the list. Other errors, such as a failed fetch, show a general one.",
    "A saved value needs its name: pass the whole item, such as { value: \"42\", label: \"Lena Hoff\" }, not only its id. It does not have to be in items.",
    "Items of another shape need itemToStringLabel and itemToStringValue. search and onCreate work with a flat list, not with groups.",
  ],
  related: ["select", "search-field", "field"],
};
