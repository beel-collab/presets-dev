import type { ComponentDocs } from "./types";

export const changelog: ComponentDocs = {
  name: "changelog",
  whenToUse: ["The page that tells customers what changed in your product, by date."],
  whenNotToUse: [
    "What happened inside one account. Use a timeline.",
    "Problems and outages. Use uptime status.",
  ],
  examples: [
    {
      title: "Changelog",
      description: "The bright line shows what came out since the last visit. Choose Fixed to see only what was repaired.",
      file: "examples/changelog/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Changelog",
      props: [
        { name: "entries", type: "ChangelogEntry[]", description: "The updates, the newest first. Each has an id, a date, a title, a text, and a list of changes." },
        { name: "lastVisit", type: "string | null", description: "The day people were here before, from their account. Without it, the browser remembers. null turns the line off." },
        { name: "storageKey", type: "string", default: '"changelog-visit"', description: "The name under which the browser remembers the last visit." },
        { name: "locale", type: "string", default: '"en-US"', description: "How dates are written." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left and Right", action: "In the filter: moves between the kinds." },
    { keys: "Enter or Space", action: "Shows only that kind. Pressed again, it shows all." },
    { keys: "Enter on a title", action: "Puts the address of that update in the address bar, to share it." },
  ],
  accessibility: [
    "New updates have the words new for you after their title, for screen readers.",
    "The place of the last visit is an item in the list, so it is read where it is seen.",
    "How many updates the filter finds is read out.",
  ],
  aiNotes: [
    "The line in the example comes from a made-up visit. Without lastVisit, the browser remembers the visit, and a first visit shows no line.",
    "Keep the id of an entry the same for ever. It is its address on the page, and it marks what people have seen.",
    "Put new entries at the top. The block does not sort them.",
    "Everything is in the page without JavaScript. Only the filter and the remembered visit need it.",
    "The last visit stays the same until the tab is closed, so loading the page again keeps the line.",
    "The filter looks at the changes of each entry. An entry without changes only shows when nothing is chosen.",
    "Text shows as plain text. For links or pictures, change Entry in changelog.tsx.",
  ],
  related: ["uptime-status", "timeline", "chip-group", "banner", "feedback-board", "release-checklist"],
};
