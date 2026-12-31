import type { ComponentDocs } from "./types";

export const notificationCenter: ComponentDocs = {
  name: "notification-center",
  whenToUse: [
    "Things that happened while people were away and that need them: approvals, mentions, failed payments.",
    "The bell at the top of an app, and the page with all notifications.",
  ],
  whenNotToUse: [
    "Saying that something people just did has worked. Use a toast.",
    "One message for everyone. Use a banner.",
    "The full history of a project. Use a timeline or an activity feed.",
  ],
  examples: [
    { title: "On a page", description: "Approve the pull request, reply to Paige, then mark the rest as read and bring it back.", file: "examples/notification-center/basic.tsx" },
    { title: "Behind a bell", description: "On phones the list comes up as a sheet.", file: "examples/notification-center/bell.tsx" },
  ],
  parts: [
    {
      name: "NotificationCenter",
      description: "The list in a card.",
      props: [
        { name: "notifications", type: "NotificationItem[]", description: "Leave it out while you load. Newest first. The type is in notification-center-state.ts. Give each one a person, or in icon the logo of the app or agent it came from." },
        { name: "onChange", type: "(change: NotificationChange) => Promise<unknown>", description: "Saves one change: read, unread, act or take-back. Throw an error when it did not work, and the change goes back." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when notifications is missing." },
        { name: "onRetry", type: "() => void", description: "Pass it only when loading did not work. The list then says so, with a “Try again” button." },
        { name: "locale", type: "string", default: '"en-US"', description: "How times and numbers are written." },
        { name: "className", type: "string", description: "Changes the look of the card." },
      ],
    },
    { name: "NotificationBell", description: "The bell with the number of unread ones. It opens the same list and takes the same props. className goes to the button." },
  ],
  keyboard: [
    { keys: "↓ ↑", action: "Goes to the same control in the next or previous row, so you can go down the names or down the dots." },
    { keys: "Home, End", action: "Goes to the first or last row." },
    { keys: "Tab", action: "Moves through the buttons of a row, its dot, and the next row." },
    { keys: "Enter", action: "Opens the notification and marks it as read. On a dot: marks it as read or unread." },
    { keys: "Escape", action: "Closes the reply first, then the list." },
  ],
  accessibility: [
    "The bell says how many are unread, and a new notification is read out.",
    "Unread rows start with the word “Unread” for screen readers, so the dot is not the only sign.",
    "When a button goes away, the focus moves to Undo. When a row leaves, it moves to the next row.",
    "The time for Undo at the bottom does not run out while the pointer or the keyboard focus is on it.",
    "With less motion, the dots and rows change at once.",
  ],
  aiNotes: [
    "onChange has to save every change on your server. The four kinds are in notification-center-state.ts.",
    "Changes show at once. When onChange throws, the change goes back and the line at the bottom says so. So throw on errors, do not return them.",
    "An action reaches your server right away, not when Undo is over. take-back has to reverse it: open the approval again, or delete the reply.",
    "For a new notification, pass a new array with all of them. A row that is the same as before keeps what people did here. When something in it is different, such as read or result, the new one replaces it.",
    "The title goes on after the name: “asked you to approve the release”. Without a person, write a full sentence and pass an icon.",
    "Set result, and leave actions out, when something was already handled before. Undo shows only for what was done in this list.",
    "If the bell and the page show at the same time, each keeps its own state. Hide the bell there, or update your own array in onChange.",
  ],
  related: ["activity-feed", "toast", "banner", "timeline", "support-widget"],
};
