import type { ComponentDocs } from "./types";

export const onboardingSteps: ComponentDocs = {
  name: "onboarding-steps",
  whenToUse: ["The first minute in a new app: three or four things to know, one at a time.", "A short explanation of how something works, in a dialog."],
  whenNotToUse: [
    "Showing where things are on the page. Use a product tour.",
    "Tasks that people do over several days. Use an onboarding checklist.",
    "Questions about people and their work. Use an onboarding survey.",
    "A form in parts. Use a stepper.",
  ],
  examples: [
    { title: "First steps", description: "The picture and the words change together. The card keeps its size.", file: "examples/onboarding-steps/basic.tsx" },
    { title: "In a dialog", description: "In a narrow place the picture stands above the words.", file: "examples/onboarding-steps/dialog.tsx" },
  ],
  parts: [
    {
      name: "OnboardingSteps",
      props: [
        { name: "steps", type: "{ title: string; text: ReactNode; picture: ReactNode }[]", description: "picture fills its side of the card. Best is a small piece of your real app. Three or four steps are best." },
        { name: "onDone", type: "() => void", description: "Runs when people press the button of the last step." },
        { name: "onSkip", type: "() => void", description: "Runs when people press Skip. Without it there is no Skip button." },
        { name: "labels", type: "{ next?, back?, skip?, done?, progress? }", description: 'Your own words. The last button says "Start".' },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to Next, Back and Skip." },
    { keys: "Enter or Space", action: "Presses the button. The focus stays on Next, so people can go on." },
  ],
  accessibility: [
    "Each new step is announced with its number and title.",
    "In the examples the pictures are hidden from screen readers. The words say everything.",
    "With reduced motion the next step appears at once.",
  ],
  aiNotes: [
    "Save in onDone and onSkip that people have seen it, and do not show it again. The component does not remember that.",
    "Titles must be different from each other. They are used as keys.",
    "The picture side is at least 18rem high, and 24rem on a wide card. Give the picture size-full, or it stands in the middle.",
    "In a dialog, take the padding away from the content and give it an aria-label, as in the second example.",
    "Say what people can do now, in one or two short sentences. Do not list all features.",
  ],
  related: ["product-tour", "onboarding-checklist", "onboarding-survey", "empty-picture", "dialog"],
};
