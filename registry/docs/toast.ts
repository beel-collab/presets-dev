import type { ComponentDocs } from "./types";

export const toastDocs: ComponentDocs = {
  name: "toast",
  whenToUse: [
    "Confirming that something worked when the page itself does not show it, such as \"Changes saved\".",
    "Offering to undo what someone just did.",
  ],
  whenNotToUse: [
    "Mistakes in a form. Show the error next to the field.",
    "Anything people must read or decide on. Use a dialog.",
    "Things the page already shows, such as a new row in a list.",
    "Messages your app holds in a list and that stay until people read them. Use a toast stack.",
    "Undo with the seconds that are left. Use an undo toast.",
  ],
  examples: [
    { title: "Basic", file: "examples/toast/basic.tsx" },
    { title: "Undo", description: "Messages with a button stay for 10 seconds.", file: "examples/toast/undo.tsx" },
    { title: "Error", description: "Errors stay until people close them.", file: "examples/toast/error.tsx" },
  ],
  parts: [
    { name: "Toaster", description: "Where the messages show up. Add it once, in the root layout." },
    {
      name: "toast(title, options)",
      description: "Shows a message. Call it from an event, such as a click or after a form is sent.",
      props: [
        { name: "type", type: "\"success\" | \"error\"", description: "Adds an icon. Errors stay until people close them." },
        { name: "description", type: "ReactNode", description: "One more line, only when the title is not enough." },
        { name: "action", type: "{ label, onClick }", description: "A button, such as Undo." },
        { name: "timeout", type: "number", default: "5000", description: "How long it stays, in milliseconds. 0 keeps it until people close it." },
      ],
    },
  ],
  keyboard: [
    { keys: "F6", action: "Moves to the messages, and back again." },
    { keys: "Tab", action: "Moves between the buttons in a message." },
    { keys: "Esc", action: "Closes the message that has focus." },
  ],
  accessibility: [
    "Screen readers say the message without moving focus. Errors are said right away.",
    "The time stops while people point at the messages or focus them.",
    "People can also swipe a message away.",
  ],
  aiNotes: [
    "Add <Toaster /> once in the root layout. Without it, nothing shows.",
    "Import toast from components/presets/toast. Do not install another toast package.",
    "Only call toast in the browser, in an event or after a request. Not while rendering, and not in a server component.",
    "Say what happened in a few words, with the name of the thing: \"Invoice sent\". Not \"Success!\".",
    "Do not put the only way to do something in a message, because it goes away.",
  ],
  related: ["dialog", "button", "undo-toast", "toast-stack"],
};
