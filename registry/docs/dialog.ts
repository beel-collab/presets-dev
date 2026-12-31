import type { ComponentDocs } from "./types";

export const dialog: ComponentDocs = {
  name: "dialog",
  whenToUse: [
    "A short task that should not leave the page, such as renaming something.",
    "Confirming something that cannot be undone.",
  ],
  whenNotToUse: [
    "Long forms or several steps. Use a page.",
    "Messages that need no action.",
    "Opening by itself when a page loads.",
  ],
  examples: [
    { title: "With a form", file: "examples/dialog/form.tsx" },
    { title: "Confirm, then close", description: "Control open so it closes only when the work is done.", file: "examples/dialog/controlled.tsx" },
  ],
  parts: [
    {
      name: "Dialog",
      description: "Holds everything and keeps track of whether it is open.",
      props: [
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
        { name: "...props", type: "Base UI Dialog.Root props", description: "Everything else is passed through." },
      ],
    },
    { name: "DialogTrigger", description: "Opens the dialog. Pass a Button to render." },
    {
      name: "DialogContent",
      description: "The window.",
      props: [
        { name: "showCloseButton", type: "boolean", default: "true", description: "Shows the X in the corner." },
        { name: "initialFocus", type: "RefObject", description: "What gets focus first. By default, the first control inside." },
        { name: "finalFocus", type: "RefObject", description: "What gets focus after it closes. By default, the button that opened it." },
        { name: "...props", type: "Base UI Dialog.Popup props", description: "Everything else is passed through." },
      ],
    },
    { name: "DialogHeader", description: "Holds the title and description." },
    { name: "DialogTitle", description: "Required. Names the dialog." },
    { name: "DialogDescription", description: "One or two sentences on what will happen." },
    { name: "DialogFooter", description: "The actions. They stack on phones." },
    { name: "DialogClose", description: "Closes the dialog. Pass a Button to render." },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the dialog from its trigger." },
    { keys: "Tab / Shift + Tab", action: "Moves inside the dialog only." },
    { keys: "Esc", action: "Closes it." },
  ],
  accessibility: [
    "Focus moves into the dialog, stays there, and returns to the trigger when it closes.",
    "The title and description are read when it opens.",
    "The page behind cannot be scrolled or used while it is open.",
  ],
  aiNotes: [
    "Always include a DialogTitle.",
    "Use render={<Button />} on DialogTrigger and DialogClose. Do not nest a Button inside them.",
    "Name the action on the button: “Delete project”, not “OK”.",
    "If saving takes time, control open and put loading on the Button.",
    "For a table, use one Dialog for all rows. Control open, and keep the chosen row in state.",
    "If the action removes the button that opened it, such as deleting a row, pass finalFocus with something that stays, such as the title of the table with tabIndex={-1}.",
  ],
  related: ["button", "field"],
};
