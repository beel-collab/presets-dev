import type { ComponentDocs } from "./types";

export const scrollShowcase: ComponentDocs = {
  name: "scroll-showcase",
  whenToUse: ["Showing how one thing in your product goes through three to five steps.", "A product that is easier to show than to explain."],
  whenNotToUse: ["Features that have nothing to do with each other. Use features.", "Steps that people should do themselves. Use stepper."],
  examples: [{ title: "Scroll showcase", description: "Scroll down. The same invoice changes with each step.", file: "examples/scroll-showcase/basic.tsx" }],
  parts: [
    {
      name: "ScrollShowcase",
      props: [
        { name: "title", type: "string", description: "The heading." },
        { name: "text", type: "ReactNode", description: "One sentence below it." },
        { name: "steps", type: "{ title: string; text: ReactNode }[]", description: "Three to five." },
        { name: "picture", type: "ComponentType<{ step: number }>", description: "Your picture. It gets the number of the step, and shows its state. The first is 0." },
      ],
    },
    {
      name: "StepSwap",
      description: "A help for your picture. It shows the child for the step, and the others wait above or below. In scroll-showcase-swap.tsx.",
      props: [
        { name: "step", type: "number", description: "The number your picture gets." },
        { name: "far", type: "boolean", default: "false", description: "Moves further, for a large part of the picture." },
        { name: "children", type: "ReactNode[]", description: "One for each step, in the same order." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The text says everything. The picture has one short description, and nothing in it takes focus.",
    "The page scrolls as usual. Nothing holds it back.",
    "With reduced motion, the picture changes at once.",
  ],
  aiNotes: [
    "Keep one object in the picture through all steps, such as one order or one booking. Do not show four unrelated screens.",
    "Each StepSwap in your picture needs as many children as there are steps.",
    "Write the picture in a file of its own that starts with \"use client\", and pass the component, not an element: picture={InvoicePicture}. The one in the example is made of a card, a badge, a timeline and a bar chart.",
    "The picture sticks to the screen. Do not put the block in a parent with overflow hidden or auto. Use overflow-clip.",
    "Under a sticky site header, set the CSS variable --header-height on a parent, so the picture stops below it.",
    "Each state of the picture has to fit into the same height: 11rem on a phone, 16rem on a wide screen.",
    "Dates in the picture use a fixed time zone, so the server and the browser agree.",
  ],
  related: ["features", "hero", "story-stage", "feature-intro"],
};
