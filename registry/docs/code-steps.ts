import type { ComponentDocs } from "./types";

export const codeSteps: ComponentDocs = {
  name: "code-steps",
  whenToUse: ["A guide that builds one file up in a few steps.", "A talk or a lesson, where people must see what changed."],
  whenNotToUse: ["One piece of code. Use code-block.", "A change somebody has to review. Use code-diff.", "Steps in different files. Use one code-block for each file."],
  examples: [
    { title: "A function that grows", description: "Step on and back. Lines that stay move to their new place, and new lines are marked.", file: "examples/code-steps/basic.tsx" },
    { title: "Longer code", description: "The code scrolls to the new lines of each step.", file: "examples/code-steps/long.tsx" },
  ],
  parts: [
    {
      name: "CodeSteps",
      props: [
        { name: "steps", type: "{ title: string; text?: ReactNode; code: string }[]", description: "What each step does, and all of the code at that step." },
        { name: "lang", type: "string", description: "ts, tsx, js, json, css, html, bash or python. Other languages show without colors." },
        { name: "title", type: "string", description: "The file name, above the code." },
        { name: "step", type: "number", description: "The step to show, starting at 0. Use it with onStepChange." },
        { name: "defaultStep", type: "number", default: "0", description: "The first step to show, when you do not keep the step yourself." },
        { name: "onStepChange", type: "(step: number) => void", description: "Called when people go to another step." },
        { name: "maxLines", type: "number", default: "18", description: "Longer code scrolls." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the steps, the two arrow buttons, the copy button and the code." },
    { keys: "Enter / Space", action: "Goes to the step. On an arrow button, press again to go on." },
    { keys: "Arrow keys", action: "Scroll the code while it has focus." },
  ],
  accessibility: [
    "The number and the name of the new step are announced.",
    "New lines have a bar beside them, not only a color.",
    "The arrow buttons keep focus at the first and the last step.",
    "With reduced motion the new code is there at once.",
  ],
  aiNotes: [
    "Each step needs all of the code, not only the new lines. The new lines are found by comparing with the step before.",
    "Keep the lines that stay exactly the same, also their quotes and commas. A line written in another way counts as new.",
    "Change one thing in each step. Three to six steps are easy to follow.",
    "In a template string, write \\` and \\${ for the ones that belong to the code.",
    "The box is as high as the longest step, so the page does not jump. Put a much longer file in a code-block.",
  ],
  related: ["code-block", "code-diff", "stepper", "copy-button"],
};
