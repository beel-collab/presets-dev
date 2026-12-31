import type { ComponentDocs } from "./types";

export const stepper: ComponentDocs = {
  name: "stepper",
  whenToUse: ["A form or a setup in 3 to 6 steps that people do in order.", "Where something is on its way, such as an order. Use the vertical one."],
  whenNotToUse: [
    "Two steps. Say it in the title instead.",
    "Tasks people can do in any order. Use a checklist.",
    "Switching between views. Use tabs.",
    "Work the computer does. Use a progress bar.",
  ],
  examples: [
    { title: "New project", description: "The answer of a step stays under its name. Press Continue, or go back to a step you have done.", file: "examples/stepper/basic.tsx" },
    { title: "Vertical", file: "examples/stepper/vertical.tsx" },
    { title: "With an error", description: "People can go to the step with the error.", file: "examples/stepper/error.tsx" },
  ],
  parts: [
    {
      name: "Stepper",
      props: [
        { name: "steps", type: "{ title, description?, optional?, error? }[]", description: "All steps in order. error is a text, and takes the place of the description." },
        { name: "current", type: "number", description: "The step people are in, from 0. Use steps.length when all are done." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Horizontal becomes \"Step 2 of 4\" when there is no room." },
        { name: "onStepSelect", type: "(index: number) => void", description: "Lets people go back to steps they have done, or to one with an error." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the steps people can go back to, when onStepSelect is set." },
    { keys: "Enter or Space", action: "Goes to that step." },
  ],
  accessibility: [
    "It is an ordered list. The current step is marked, and done and error are said in words.",
    "Screen readers hear the new step when it changes.",
    "Each state has its own mark: a check, a number in a filled circle, a number in a thin circle, or an exclamation mark.",
  ],
  aiNotes: [
    "current starts at 0. Set it to steps.length after the last step, so the last one gets its check.",
    "It only shows where people are. The form, the Back and Continue buttons and checking the answers are yours.",
    "In the full view, steps after the current one cannot be pressed, on purpose. Do not add links to them.",
    "In the short form for small screens, steps cannot be pressed. Always add a Back button.",
    "Write error as a short sentence that says what to fix, not true.",
    "Move focus to the heading or the first field of the new step yourself.",
  ],
  related: ["checklist", "progress", "tabs"],
};
