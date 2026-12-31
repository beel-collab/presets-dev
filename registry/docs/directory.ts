import type { ComponentDocs } from "./types";

export const directory: ComponentDocs = {
  name: "directory",
  whenToUse: [
    "The people of a company, a school or a club: who does what, who leads whom and how to reach them.",
    "When people sit in more than one place, and nobody knows who is at work right now.",
  ],
  whenNotToUse: [
    "Customers, with notes and deals. Use contacts.",
    "Who may sign in, and what they may do. Use members.",
    "The people on a public website. Use team.",
  ],
  examples: [{ title: "Directory", file: "examples/directory/basic.tsx" }],
  parts: [
    {
      name: "Directory",
      description: "The whole page.",
      props: [
        { name: "people", type: "Colleague[]", description: "Everybody, with their team, place, manager, hours and what they know. Leave it out while you load." },
        { name: "company", type: "string", description: "The name of the company, at the top." },
        { name: "logo", type: "ReactNode", description: "Your logo, an svg or img. Without it, the name shows in words." },
        { name: "places", type: "Place[]", description: "The offices, each with its time zone. Leave it out while you load, and pass an empty list when there are none." },
        { name: "me", type: "string", description: "The id of the person who is signed in. Without them, the shared hours do not show." },
        { name: "now", type: "string", description: "The moment it is now, such as “2026-03-11T14:20:00Z”. Everybody’s time and who is at work come from it." },
        { name: "chatHref", type: "(person) => string | undefined", description: "The address of a chat with somebody, in the app you use. Without it, there is no button for it." },
        { name: "defaultPerson", type: "string", description: "The id of the person to start with." },
        { name: "onPersonChange", type: "(id: string | undefined) => void", description: "Called when another person opens, and with undefined on the first page." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when people or places are missing." },
        { name: "onRetry", type: "() => void", description: "Shows a message with a button to try again." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "How times and days are written." },
      ],
    },
    { name: "DirectoryList", description: "The faces in rows, by team. In directory-list.tsx." },
    { name: "DirectoryPerson", description: "One person in the middle, their manager above and their people below. In directory-person.tsx." },
    { name: "DirectoryHours", description: "Two working days on one line of time. In directory-hours.tsx." },
    { name: "findPeople", description: "The search by name, job, team, place, skill, email and phone number. It finds names that are written a little wrong. In directory-search.ts." },
    { name: "getSharedDay", description: "The next hours two people are both at work, across time zones and summer time. In directory-time.ts." },
    { name: "useFaceGlide", description: "Moves a face from its old place to its new one. In directory-glide.ts." },
  ],
  keyboard: [
    { keys: "/", action: "Goes to the search." },
    { keys: "Down arrow", action: "In the search, goes to the first person." },
    { keys: "Enter", action: "In the search, opens the best match. On a face, opens that person." },
    { keys: "Arrow keys, Home / End", action: "Go between the faces. Up from the first row goes to the search." },
    { keys: "Esc", action: "Goes back to where you came from. In the search, clears it." },
  ],
  accessibility: [
    "The list of faces is one stop for the Tab key.",
    "When a person opens, the focus moves to their name. Going back returns it to the face you came from.",
    "The dot for “at work” is filled or open, not colored, and screen readers hear it in words.",
    "The line of time has the same content as a sentence above it.",
  ],
  aiNotes: [
    "Show it as the whole page: return <Directory> from the route. It already has a <main> and an h1.",
    "now does not move by itself. Take the time on the server for the first render, keep it in a state, and let an effect set new Date().toISOString() every minute.",
    "Pass your company and logo. They stand above the search.",
    "boss, ask and the ids in worksWith point to other people. Ids that are not in the list are left out.",
    "Put onPersonChange in the address, such as /people/ines, and pass that id as defaultPerson. Then people can share a link to somebody.",
    "Hours have to start and end on the same day. Night work over midnight is not supported yet.",
  ],
  related: ["contacts", "members", "team", "avatar", "search-field"],
};
