import type { ComponentDocs } from "./types";

export const popover: ComponentDocs = {
  name: "popover",
  whenToUse: ["A little more about something, next to it.", "One or two fields or settings that belong to a button."],
  whenNotToUse: [
    "A list of actions. Use a dropdown menu.",
    "Naming an icon. Use a tooltip.",
    "Something people must answer before they go on. Use a dialog.",
  ],
  examples: [
    { title: "Basic", file: "examples/popover/basic.tsx" },
    { title: "With a form", description: "Control open to close it after saving.", file: "examples/popover/form.tsx" },
  ],
  parts: [
    {
      name: "Popover",
      description: "Holds the trigger and the content.",
      props: [
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      ],
    },
    { name: "PopoverTrigger", description: "Opens it. Pass a Button to render." },
    {
      name: "PopoverContent",
      description: "The box that opens.",
      props: [
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "Where it opens. It flips when there is no room." },
        { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "How it lines up with the trigger." },
        { name: "anchor", type: "Element | RefObject", description: "Opens next to another element than the trigger." },
      ],
    },
    { name: "PopoverTitle", description: "Names the popover for screen readers." },
    { name: "PopoverDescription", description: "One line under the title." },
    { name: "PopoverClose", description: "Closes it. Pass a Button to render." },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens it, and moves into it." },
    { keys: "Tab", action: "Moves through the controls inside." },
    { keys: "Esc", action: "Closes it and goes back to the trigger." },
  ],
  accessibility: ["The trigger says whether it is open.", "Focus moves in when it opens and back when it closes."],
  aiNotes: [
    "Include a PopoverTitle, or give PopoverContent an aria-label.",
    "Use render={<Button />} on PopoverTrigger. Do not nest a Button inside it.",
    "Set a width with className when 18rem does not fit. It never gets wider than the screen.",
  ],
  related: ["dropdown-menu", "tooltip", "dialog"],
};
