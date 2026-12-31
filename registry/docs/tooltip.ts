import type { ComponentDocs } from "./types";

export const tooltip: ComponentDocs = {
  name: "tooltip",
  whenToUse: [
    "Naming a button that has only an icon.",
    "Showing a keyboard shortcut.",
  ],
  whenNotToUse: [
    "Anything people must read. Tooltips do not open on touch screens.",
    "Links, buttons or forms. Use a popover or dialog.",
    "Repeating text that is already visible.",
  ],
  examples: [
    { title: "Basic", description: "Point at it, or reach it with the Tab key.", file: "examples/tooltip/basic.tsx" },
    { title: "Sides", file: "examples/tooltip/sides.tsx" },
  ],
  parts: [
    {
      name: "TooltipProvider",
      description: "Optional. Put it around several tooltips, so the next one opens right away.",
      props: [
        { name: "delay", type: "number", default: "600", description: "Milliseconds to wait before opening." },
      ],
    },
    { name: "Tooltip", description: "Holds one trigger and its content." },
    { name: "TooltipTrigger", description: "The control it describes. Pass a Button to render." },
    {
      name: "TooltipContent",
      props: [
        { name: "side", type: "\"top\" | \"right\" | \"bottom\" | \"left\"", default: "\"top\"", description: "Where it opens. It flips when there is no room." },
        { name: "align", type: "\"start\" | \"center\" | \"end\"", default: "\"center\"", description: "How it lines up with the control." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Shows the tooltip when its control gets focus." },
    { keys: "Esc", action: "Hides it." },
  ],
  accessibility: [
    "Opens on hover and on keyboard focus.",
    "It is a visual label only. Screen readers use the control’s own name.",
  ],
  aiNotes: [
    "Give an icon-only trigger an aria-label with the same words as the tooltip.",
    "Use render={<Button />} on TooltipTrigger. Do not nest a Button inside it.",
    "Never put important information only in a tooltip.",
  ],
  related: ["button", "dialog"],
};
