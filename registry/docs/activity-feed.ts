import type { ComponentDocs } from "./types";

export const activityFeed: ComponentDocs = {
  name: "activity-feed",
  whenToUse: [
    "Showing a team what everyone did: in a project, a shop or a workspace.",
    "Finding out who changed something, and when.",
  ],
  whenNotToUse: [
    "Things that need an answer from people. Use a notification center.",
    "The short history of one thing, such as one order. Use a timeline.",
    "Records where every line and exact time counts, such as a security log. Use a table.",
  ],
  examples: [{ title: "Activity feed", description: "Press a name, such as Sam Ortiz or Order 2049, to see only that. Press it again to go back.", file: "examples/activity-feed/basic.tsx" }],
  parts: [
    {
      name: "ActivityFeed",
      props: [
        { name: "events", type: "ActivityEvent[]", description: "Leave it out while you load. The newest events, newest first. The type is in activity-feed-state.ts. An AI agent is a person with its logo in icon. Pass a new array when something happened, and it slides in." },
        { name: "hasOlder", type: "boolean", default: "true", description: "There are older events than these." },
        { name: "onLoad", type: "(query: ActivityQuery & { before?: ActivityEvent }) => Promise<ActivityPage>", description: "Gets events that match the filter and are older than before. Throw an error when it did not work." },
        { name: "kinds", type: "ActivityKind[]", description: "The kinds people can filter by, each with a value, a label and an icon." },
        { name: "people", type: "ActivityPerson[]", description: "Everybody people can filter by. Without it, these are the people in the events that are here." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when events are missing." },
        { name: "onRetry", type: "() => void", description: "Pass it only when loading the first events did not work. The feed then says so, with a “Try again” button." },
        { name: "title", type: "string", default: '"Activity"', description: "The heading." },
        { name: "locale", type: "string", default: '"en-US"', description: "How days, times and numbers are written." },
        { name: "timeZone", type: "string", default: "that of the computer", description: "Such as “Europe/Berlin”. It decides where a day ends." },
        { name: "className", type: "string", description: "Changes the look of the card." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter on a name", action: "Shows only that person or thing. The focus stays on the name, and Enter goes back to everything." },
    { keys: "Enter on a folded row", action: "Shows the events in it." },
    { keys: "← →", action: "Moves between the kinds." },
    { keys: "Enter on “Show older”", action: "Loads older events and goes to the first of them." },
  ],
  accessibility: [
    "Names are buttons that say whether they are on. They are underlined then, too.",
    "Screen readers hear what is shown after a filter, and an event that comes in.",
    "Days are headings and events are lists, so people can jump between them.",
    "With less motion, rows change places at once.",
  ],
  aiNotes: [
    "Pass hasOlder={false} when events has everything there is, or “Show older” asks your server for more.",
    "An event is one sentence: person, action, thing, rest. Write action so that it goes on after the name (“packed”), and rest so that it goes on after the thing (“to Friday”).",
    "Three or more similar events within two hours of each other fold into one row. For “packed 14 orders” the events need many: “orders”. Events with a text never fold. Change the limits in activity-feed-fold.ts.",
    "onLoad has to filter on your server. The feed shows matches it already has, then asks for ones that are older than before. Send all kinds when query.kinds is empty.",
    "Use the same person.id and thing.id everywhere, and unique event ids. Filters, folding and new events depend on them.",
    "An event that is no longer in events stays in the feed. To take events out or start again, give ActivityFeed another key.",
    "The filter bar sticks to the top while people scroll. If your app has a fixed header, change top-0 to its height. A parent with overflow hidden stops it from sticking.",
    "The server shows gray shapes and the browser fills in the events, because the day of an event depends on the time zone.",
  ],
  related: ["timeline", "notification-center", "table", "chip-group", "reactions", "comments"],
};
