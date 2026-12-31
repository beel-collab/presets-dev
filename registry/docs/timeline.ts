import type { ComponentDocs } from "./types";

export const timeline: ComponentDocs = {
  name: "timeline",
  whenToUse: ["The history of a project, an order or a customer.", "Who did what, and when."],
  whenNotToUse: ["Rows people compare or sort. Use a table.", "Steps that are still to come. Show a step counter."],
  examples: [
    { title: "Basic", file: "examples/timeline/basic.tsx" },
    { title: "New events", description: "Newer events open a space at the top.", file: "examples/timeline/live.tsx" },
  ],
  parts: [
    {
      name: "Timeline",
      props: [
        { name: "events", type: "{ id, at, title, person?, icon?, details? }[]", description: "What happened, in any order. at is a Date, an ISO string or milliseconds." },
        { name: "empty", type: "ReactNode", default: '"Nothing has happened yet."', description: "Shown when there are no events." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for dates and times." },
        { name: "timeZone", type: "string", description: "Such as \"Europe/Berlin\". Without it, people see their own time." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next event with details." },
    { keys: "Enter or Space", action: "Opens or closes the details." },
  ],
  accessibility: [
    "Each day is a heading with a list under it.",
    "The newest event is announced when it comes in.",
    "The full date is in the title of each time.",
  ],
  aiNotes: [
    "Give every event a steady id from your data. With an index as id, new events do not slide in.",
    "title is plain text, so it can be announced. Put links, quotes and pictures in details.",
    "With a person, write title so it goes on after the name: \"approved the budget\".",
    "It is not connected to anything live. Add new events to the array and they slide in.",
    "Pass timeZone when you know it. Without it, the server renders UTC and the times change once the page is ready.",
    "Day names other than Today and Yesterday follow locale. Translate those two in nameOfDay.",
  ],
  related: ["avatar", "table", "accordion"],
};
