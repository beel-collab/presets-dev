import type { ComponentDocs } from "./types";

export const goals: ComponentDocs = {
  name: "goals",
  whenToUse: ["Goals with a number to reach and a day to reach it, for a team or a whole company.", "People who should say in a few seconds how far they are."],
  whenNotToUse: ["Steps that are done or not. Use a checklist.", "How full a limit is. Use a usage meter.", "Planned against spent money. Use the budget report."],
  examples: [
    {
      title: "Goals",
      description: "Open a goal and change its number: the bar, the line and the day it will be reached move before you save.",
      file: "examples/goals/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Goals",
      props: [
        { name: "goals", type: "Goal[]", description: "Leave it out while you load. The goals: name, owner, the number at the start and to reach, first and last day, what is counted, and the updates, oldest first." },
        { name: "today", type: "string", description: 'The day of today, such as "2026-12-23". Everything about time comes from it.' },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "onUpdate", type: "(goalId: string, update: GoalUpdate) => Promise", description: "Saves a new number and note. Throw an error when it did not work: the form says so and keeps what people typed." },
        { name: "onUndo", type: "(goalId: string, update: GoalUpdate) => Promise", description: "Takes back an update that was just saved. Throw an error when it did not work. Without it, there is no Undo." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when goals are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the goals, and through the form of the open one." },
    { keys: "Enter or Space", action: "On a goal, opens or closes it." },
    { keys: "Up / Down arrow", action: "In the number field, one more or one less." },
    { keys: "Enter", action: "In a field, saves." },
  ],
  accessibility: [
    "The state is always a word, such as 12 days behind. The bar and the chart are only pictures of the same numbers.",
    "Saved, taken back and not saved are read out. After Undo the keyboard goes to the number field.",
    "With reduced motion the bar and the lines change at once.",
  ],
  aiNotes: [
    "Pass today from your server or after the page has loaded. A date made while rendering can differ between server and browser.",
    "from and to decide the direction. For a number that should go down, make to smaller than from.",
    "On time is worked out, not stored: the goal goes on at the average speed since its first day, and has to arrive by its last day. Change judge in goals-math.ts for goals that grow in jumps.",
    "An update is shown at once after onUpdate is done. When you pass other goals, they take the place of the ones on the screen, and numbers that are not saved yet stay in their fields.",
    'The update says "You" as the author. Let your server set the real name.',
    "Goals cannot be added or edited here, only updated.",
  ],
  related: ["checklist", "usage-meter", "budget-report", "progress"],
};
