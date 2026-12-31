import type { ComponentDocs } from "./types";

export const productTour: ComponentDocs = {
  name: "product-tour",
  whenToUse: [
    "Three to five things on one page that new people miss.",
    "People ask for it with a button, or see it once after they sign up.",
  ],
  whenNotToUse: [
    "Steps on several pages that people have to do. Use an onboarding checklist.",
    "One new feature. Use a popover or the feature intro.",
    "A page that is hard to understand. Fix the page first.",
    "A few words and drawings before people see the app. Use onboarding steps.",
  ],
  examples: [
    { title: "A tour of the pages", description: "Leave it and come back: it goes on where you stopped.", file: "examples/product-tour/basic.tsx" },
    { title: "Far down, and one part is missing", description: "The list scrolls by itself, and the missing part is left out of the count.", file: "examples/product-tour/far.tsx" },
  ],
  parts: [
    {
      name: "ProductTour",
      description: "The light and the card. Put it anywhere on the page.",
      props: [
        { name: "steps", type: "TourStep[]", description: "Required. Each has target (a CSS selector), title, text, and optionally side." },
        { name: "open", type: "boolean", description: "Required. Whether the tour is running." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Required. Called with false when people leave or finish." },
        { name: "defaultStep", type: "number", default: "0", description: "The step to begin with. Opened again, a tour goes on where people left it." },
        { name: "onStepChange", type: "(step: number) => void", description: "Called on every step. Save it when people should go on another day." },
        { name: "onFinish", type: "() => void", description: "Called after the last step, not when people leave early." },
        { name: "dim", type: "boolean", default: "true", description: "Makes the rest of the page darker. It can still be used." },
        { name: "labels", type: "{ next, back, done, close, progress }", description: "Replaces some of the words, for another language." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Goes to the next step." },
    { keys: "Left / Right", action: "Goes back or on. The last step only ends with its button." },
    { keys: "Esc", action: "Leaves the tour." },
  ],
  accessibility: [
    "The focus goes to the card, and back to where it was when the tour ends.",
    "Each step is read aloud when it comes.",
    "The page is never locked. People can use what the tour points at.",
    "With reduced motion the light jumps instead of gliding, and the page does not scroll slowly.",
  ],
  aiNotes: [
    "Mark the parts with an attribute of their own, such as data-tour=\"search\", and use [data-tour=search] as the target. Class names change.",
    "Render ProductTour once and keep it mounted. Switch open. If you remove it, it forgets the step.",
    "Do not check yourself if a part is there. A missing or hidden one is skipped and not counted.",
    "For another day, save the number from onStepChange and pass it as defaultStep. It is only read once, so load it before you render.",
    "Do not start it on every visit. Remember in your data that onFinish was called.",
    "Point at one small thing for each step, not at half of the page. The card needs room next to it.",
  ],
  related: ["onboarding-checklist", "onboarding-steps", "popover", "feature-intro"],
};
