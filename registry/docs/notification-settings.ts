import type { ComponentDocs } from "./types";

export const notificationSettings: ComponentDocs = {
  name: "notification-settings",
  whenToUse: ["The part of someone’s own settings where they choose which messages they get, and by which way.", "Letting people pause everything for some hours or days."],
  whenNotToUse: [
    "One or two choices. A switch in the settings page is enough.",
    "Showing the messages themselves. This block only decides what is sent.",
  ],
  examples: [
    {
      title: "Notification settings",
      description: "Press a box and move over others to change them together. Pause all, and see which messages still arrive.",
      file: "examples/notification-settings/basic.tsx",
    },
  ],
  parts: [
    {
      name: "NotificationSettings",
      props: [
        { name: "groups", type: "MessageGroup[]", description: "Leave it out while you load. The messages in groups. by lists the ways that are on. always lists the ways people cannot turn off." },
        { name: "email", type: "string", description: "Where the emails go." },
        { name: "phone", type: "string | null", description: "Where the texts go. null turns the phone column off." },
        { name: "pausedUntil", type: "string | null", default: "null", description: "When the pause ends, as an ISO date with a time." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes in place of the choices, also when groups is missing." },
        { name: "onSave", type: "(choices: Choice[]) => Promise<unknown>", description: "Gets each change as { id, way, on }. Often one, more when people change several together. Throw an error when it did not work, and they go back." },
        { name: "onPause", type: "(until: Date | null) => Promise<unknown>", description: "Gets the end of the pause, or null when people resume. Throw an error when it did not work, and it goes back." },
        { name: "profileHref", type: "string", description: "Where people change their email and phone number. Without it, there is no link." },
        { name: "locale", type: "string", default: '"en-US"', description: "How the end of the pause is written." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Go from box to box." },
    { keys: "Space", action: "Turns a box on or off." },
    { keys: "Enter on Pause all", action: "Opens the list of times. The arrow keys and Enter pick one." },
  ],
  accessibility: [
    "Each message is a named group, so a screen reader says “New version is live, Email”.",
    "Boxes that are always on can be reached and read, but not changed.",
    "Saved, paused and resumed are read out. When a change is not saved, that is an alert.",
    "After pausing, the focus is on Resume now. After resuming, it is back on Pause all.",
  ],
  aiNotes: [
    "onSave and onPause have to save on your server. Changes show at once, so throw on errors, do not return them.",
    "The pause has to work on your server too. Messages in always must still be sent, and the pause must end there by itself.",
    "onSave gets only the changes, not the whole list.",
    "To add a way or rename one, edit the ways list in notification-settings-row.tsx. With more than three, the narrow layout needs a second line.",
    "Changes stay inside the block. If you load other groups for another person, give it a new key.",
  ],
  related: ["profile-page", "settings-search", "switch", "checkbox"],
};
