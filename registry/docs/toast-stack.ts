import type { ComponentDocs } from "./types";

export const toastStack: ComponentDocs = {
  name: "toast-stack",
  whenToUse: ["Messages that come while people do something else and stay until they are read, such as finished exports or paid invoices.", "When your app holds the list of messages, for example from a server."],
  whenNotToUse: [
    "A short answer to a click that goes away by itself, such as \"Changes saved\". Use a toast: you call it as a function.",
    "One step to take back. Use an undo toast.",
    "Everything that ever happened. Use a notification center.",
  ],
  examples: [
    { title: "Basic", description: "Point at the stack, tap it or move there with Tab.", file: "examples/toast-stack/basic.tsx" },
    { title: "In the corner of the screen", file: "examples/toast-stack/corner.tsx" },
  ],
  parts: [
    {
      name: "ToastStack",
      props: [
        { name: "items", type: "{ id, title, description?, tone?, icon?, action? }[]", description: "The messages, newest last. tone is \"info\", \"success\", \"warning\" or \"error\" and adds an icon. icon takes its place, such as an avatar." },
        { name: "onDismiss", type: "(id: string) => void", description: "Take the message out of items." },
        { name: "onDismissAll", type: "() => void", description: "Adds \"Dismiss all\" over the open stack." },
        { name: "max", type: "number", default: "5", description: "How many show when it is open. Older ones move up when newer ones are gone." },
        { name: "className", type: "string", description: "Use \"relative end-0 bottom-0\" to put it inside your page. It stands in the corner of the screen otherwise." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the newest message and opens the stack. Then through the buttons of each message." },
    { keys: "Enter or Space", action: "On the X, takes the message away and moves to the next one." },
  ],
  accessibility: [
    "New messages are read out without moving the focus.",
    "All messages can be read by a screen reader, also while the stack is closed.",
    "Each tone has its own icon, not only a color.",
    "With reduced motion the stack opens at once.",
  ],
  aiNotes: [
    "Messages do not go away by themselves. Take them out of items in onDismiss.",
    "Add new messages at the end of items. The last one lies on top.",
    "It opens upward, so leave room over it. It is made for the lower edge.",
    "Give every message its own id that stays the same. Do not use the index.",
    "action does not close the message. Call your own onDismiss code in it when it should.",
  ],
  related: ["toast", "undo-toast", "notification-center"],
};
