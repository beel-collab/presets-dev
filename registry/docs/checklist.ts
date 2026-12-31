import type { ComponentDocs } from "./types";

export const checklist: ComponentDocs = {
  name: "checklist",
  whenToUse: ["The 3 to 6 things a new account should do first.", "Things to finish before a launch, in any order."],
  whenNotToUse: [
    "A flow people do in one go, in a fixed order. Use a stepper.",
    "Tasks people write themselves. Use checkboxes in a list.",
    "Nothing to show yet on a page. Use an empty state.",
  ],
  examples: [
    { title: "A new account", description: "Do a step: it gets its check and the next one opens.", file: "examples/checklist/basic.tsx" },
    { title: "Done somewhere else", description: "A step gets its check wherever people do it.", file: "examples/checklist/elsewhere.tsx" },
  ],
  parts: [
    {
      name: "Checklist",
      props: [
        { name: "title", type: "string", description: "The heading." },
        { name: "items", type: "{ id, title, description?, action?, done }[]", description: "The steps. action is the button that does the step or goes to it. It goes away when the step is done." },
        { name: "as", type: '"h2" | "h3"', default: '"h3"', description: "The heading level that fits the page. The steps use the next one." },
        { name: "doneTitle", type: "string", default: '"You are all set"', description: "The heading when every step is done." },
        { name: "doneText", type: "ReactNode", description: "What people can do next, when every step is done." },
        { name: "open", type: "boolean", description: "Whether it is on the page, when you control it." },
        { name: "defaultOpen", type: "boolean", default: "true", description: "Whether it starts on the page." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when people close the finished list." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the steps and the button of the open one." },
    { keys: "Enter or Space", action: "Opens or closes a step." },
  ],
  accessibility: [
    "Each step says whether it is done, and whether it is open.",
    "Screen readers hear when a step is done. If focus was in that step, it goes to the next one, and to Close after the last one.",
  ],
  aiNotes: [
    "done comes from you. Pressing a step only opens it. Set done from real data, such as whether a project exists.",
    "It opens the first step that is not done, and moves on by itself when the open step gets done.",
    "Closing is not saved. Save it in onOpenChange and pass defaultOpen={false} next time.",
    "Start with one step already done, such as creating the account, but only if it is true.",
    "Give each step one button in action. It is left out by itself once the step is done.",
    "It installs use-fold.ts, the same file as the alert and the banner.",
  ],
  related: ["stepper", "progress", "empty-state", "accordion", "release-checklist"],
};
