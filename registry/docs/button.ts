import type { ComponentDocs } from "./types";

export const button: ComponentDocs = {
  name: "button",
  whenToUse: [
    "Submitting a form, saving, deleting, or opening a dialog or menu.",
    "Use the default variant once per section, for the most important action.",
    "Use secondary, the soft gray one, for the actions next to it, and ghost for the least important ones.",
  ],
  whenNotToUse: [
    "Going to another page. Use a real link styled with buttonVariants.",
    "Turning a setting on or off. Use a switch.",
    "Choosing one of several options. Use a radio group or tabs.",
  ],
  examples: [
    { title: "Variants", file: "examples/button/variants.tsx" },
    { title: "Sizes", file: "examples/button/sizes.tsx" },
    {
      title: "With an icon",
      description: "A button with only an icon needs an aria-label.",
      file: "examples/button/icons.tsx",
    },
    {
      title: "Loading",
      description: "Press it to see the spinner. The width stays the same, so nothing around it moves.",
      file: "examples/button/loading.tsx",
    },
    { title: "Disabled", file: "examples/button/disabled.tsx" },
    {
      title: "Link that looks like a button",
      description: "Put buttonVariants on an <a> or your framework's link component.",
      file: "examples/button/link.tsx",
    },
  ],
  parts: [
    {
      name: "Button",
      props: [
        {
          name: "variant",
          type: '"default" | "secondary" | "outline" | "ghost" | "destructive" | "link"',
          default: '"default"',
          description: "How strongly the button stands out. Default is ink, secondary is soft gray, ghost has no fill until people point at it, and destructive is soft red.",
        },
        { name: "size", type: '"sm" | "default" | "lg" | "icon"', default: '"default"', description: "Height and padding." },
        {
          name: "loading",
          type: "boolean",
          default: "false",
          description: "Shows a spinner and blocks clicks. Keeps the width and keyboard focus.",
        },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the button and blocks clicks." },
        {
          name: "type",
          type: '"button" | "submit" | "reset"',
          default: '"button"',
          description: 'Set "submit" to submit a form. A plain HTML button submits by default; this one does not.',
        },
        { name: "...props", type: "Base UI Button props", description: "Everything else is passed to the button, including onClick." },
      ],
    },
    { name: "buttonVariants", description: "Returns the class names, for links that should look like a button. Import it from button-variants." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves focus to the button." },
    { keys: "Enter or Space", action: "Presses the button." },
  ],
  accessibility: [
    "Renders a real <button>.",
    "Keyboard focus shows a clear outline. Mouse clicks do not.",
    "While loading, it keeps focus, sets aria-busy and adds “Loading” to its name.",
    "The press effect is turned off when the user prefers reduced motion.",
  ],
  aiNotes: [
    'Inside a form, always set type="submit" on the submit button.',
    "Do not wrap a Button in a link, or a link in a Button. Use buttonVariants on the link, imported from \"@/components/presets/button-variants\".",
    "Pass loading instead of changing the label or adding your own spinner.",
    'Give size="icon" buttons an aria-label.',
    "Do not pass color classes. Pick a variant.",
    "Use outline only on a colored or busy background, where the gray fill of secondary does not stand out.",
  ],
  related: ["dialog", "tooltip", "field"],
};
