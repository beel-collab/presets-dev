import type { ComponentDocs } from "./types";

export const timeAgo: ComponentDocs = {
  name: "time-ago",
  whenToUse: [
    "How long ago matters more than the exact time, such as in a feed, a comment or a list of drafts.",
    "Something comes soon, such as the next backup.",
  ],
  whenNotToUse: [
    "People plan with it, such as a meeting or a deadline. Write the date and the time.",
    "Every second counts. Use a countdown.",
    "Records people compare, such as a log. Exact times are easier to compare.",
  ],
  examples: [
    { title: "In a feed", description: "Point at a time, or go there with Tab, to see it exactly.", file: "examples/time-ago/basic.tsx" },
    { title: "Languages and lengths", description: "The words come from the browser, so every language works.", file: "examples/time-ago/languages.tsx" },
    { title: "Inside a link", description: "Without the tip. After 30 days it shows the date.", file: "examples/time-ago/link.tsx" },
  ],
  parts: [
    {
      name: "TimeAgo",
      props: [
        { name: "date", type: "Date | string | number", description: "The moment, in the past or the future. A text needs its time zone, such as the Z in \"2026-12-25T09:30:00Z\"." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language of the words and the date." },
        { name: "length", type: "\"long\" | \"short\" | \"narrow\"", default: "\"long\"", description: "5 minutes ago, 5 min. ago or 5m ago." },
        { name: "days", type: "number", default: "30", description: "Further away than this it shows the date. Infinity always counts." },
        { name: "timeZone", type: "string", default: "that of the reader", description: "Decides when yesterday was, and the exact time." },
        { name: "tip", type: "boolean", default: "true", description: "Shows the exact time on hover, focus and touch. Turn it off inside a link or a button." },
        { name: "...props", type: "time props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the time and shows it exactly." },
    { keys: "Escape", action: "Hides the exact time." },
  ],
  accessibility: [
    "It is a real <time> with the exact moment in it, for browsers and search engines.",
    "Screen readers read the exact time after the words.",
    "The words change quietly. Nothing is read out by itself.",
  ],
  aiNotes: [
    "Do not add your own timer or a key that changes. It keeps itself right, also after the computer slept, with one clock for the whole page.",
    "Pass the moment from your data. Do not work out the minutes yourself, and do not pass Date.now() in the first render.",
    "The server writes the date, such as “Dec 25, 2026”, and the browser changes it to “5 minutes ago”. That is on purpose: the server does not know the clock of the reader.",
    "Set tip to false inside a link, a button or a menu item. Something you can focus must not be inside another one.",
    "The words start with a small letter, such as “yesterday”. Put it after other words, or add inline-block and first-letter:uppercase.",
    "A date that cannot be read shows nothing.",
  ],
  related: ["tooltip", "countdown", "timeline", "date-picker"],
};
