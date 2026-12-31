import type { ComponentDocs } from "./types";

export const alert: ComponentDocs = {
  name: "alert",
  whenToUse: [
    "Something people should know while they are on this page, such as a card that is about to expire.",
    "What went wrong with a form or a request, next to where it happened.",
  ],
  whenNotToUse: [
    "Saying that something just worked, such as \"Saved\". Use a toast.",
    "News for the whole site. Use a banner.",
    "A question people must answer before they go on. Use a dialog.",
    "An error in one field. Use the error of the field.",
  ],
  examples: [
    { title: "Basic", description: "Close it: the page below follows.", file: "examples/alert/basic.tsx" },
    { title: "Four kinds", description: "Each kind has its own shape. Only errors are red.", file: "examples/alert/kinds.tsx" },
    { title: "After a failed action", description: "Control open to show it when something goes wrong.", file: "examples/alert/error.tsx" },
  ],
  parts: [
    {
      name: "Alert",
      description: "The text under the title goes in as children.",
      props: [
        { name: "title", type: "ReactNode", description: "What happened, in one short sentence." },
        { name: "type", type: '"info" | "success" | "warning" | "error"', default: '"info"', description: "Sets the icon. Errors are red." },
        { name: "action", type: "ReactNode", description: "One or two small buttons. They move under the text when there is no room." },
        { name: "closable", type: "boolean", default: "false", description: "Adds a close button." },
        { name: "open", type: "boolean", description: "Whether it is on the page, when you control it." },
        { name: "defaultOpen", type: "boolean", default: "true", description: "Whether it starts on the page." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when people close it." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the action, then to the close button." },
    { keys: "Enter or Space", action: "Presses the button. After closing, focus goes to the next control on the page." },
  ],
  accessibility: [
    "The icon says the kind: Information, Success, Warning or Error.",
    "Screen readers read an error at once when it appears, and the other kinds when they are free.",
  ],
  aiNotes: [
    "Say what happened in title and what to do about it in children. Do not write \"Error\" or \"Warning\" there, the icon says it.",
    "Closing is not saved. To keep it closed after a reload, save it in onOpenChange and pass defaultOpen.",
    "Use open and onOpenChange to show or hide it with motion. With {failed && <Alert />} it appears and goes at once.",
    "Use Button size=\"sm\" in action.",
    "Closing also closes the space around it in a flex column or a block with margins. In a grid the gap goes at the end, so use a flex column for stacks.",
    "It installs use-fold.ts next to it. The banner and the checklist use the same file.",
  ],
  related: ["banner", "toast", "dialog", "field"],
};
