import type { ComponentDocs } from "./types";

export const roadmap: ComponentDocs = {
  name: "roadmap",
  whenToUse: ["Plans with a first and a last day, when some of them have to wait for others and people want to see what happens if one takes longer."],
  whenNotToUse: [
    "Tasks that go through steps, without dates that depend on each other. Use the kanban.",
    "How far all projects of a team are. Use the project board.",
    "A list of things that already happened. Use the timeline.",
  ],
  examples: [{ title: "Roadmap", file: "examples/roadmap/basic.tsx" }],
  parts: [
    {
      name: "Roadmap",
      description: "The whole page.",
      props: [
        { name: "title", type: "string", description: "The name of what people plan, at the top." },
        { name: "today", type: "string", description: 'The day it is for the person, such as "2027-03-10". It draws the line of today and decides what is late.' },
        { name: "people", type: "string[]", description: "The names of everyone who can lead a plan. A new plan starts with the first one." },
        { name: "plans", type: "Plan[]", description: "The plans to start with, read once when loading is over. `after` holds the ids of the plans a plan waits for. Leave it out while you load them. An empty list says that there are no plans yet." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray bars, also when plans is missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. The page then shows a message with a button that calls it." },
        { name: "onSave", type: "(id, plan?) => Promise<void>", description: "Saves one plan. Without a plan, it was deleted. Throw an error when it did not work: the change stays on the page, and a message says so, with a button to try again." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up and Down", action: "Go to other bars." },
    { keys: "Enter", action: "Opens the plan." },
    { keys: "Space", action: "Lifts the bar. Space again puts it down and Esc puts it back." },
    { keys: "Left and Right", action: "Move a lifted bar by a day. With Shift, they move only its last day." },
    { keys: "Page Up and Page Down", action: "Move a lifted bar by a week." },
    { keys: "Cmd or Ctrl + Z", action: "Undoes the last change. With Shift, it does it again." },
  ],
  accessibility: [
    "Everything that dragging does can also be done with the keys and in the open plan: dates, length and what a plan waits for.",
    "The name of a bar says its dates, who leads it, how far it is, whether it is late and what it waits for. So the lines are not the only place that shows this.",
    "Every step of a move is announced, and so is how many other plans moved along.",
    "Lines inside a group always show. A line to another group shows when you point at one of its two plans, or when the two do not fit, so the chart stays calm.",
    "Every group has its own color and its name. Late plans say so in words, and plans that do not fit have a dashed line and a sentence at the top, so color is never the only sign.",
    "On phones the chart becomes a list that fits the width. A press opens the plan, with buttons that move it by a day or a week.",
  ],
  aiNotes: [
    "Show it as the whole page: return <Roadmap … /> with its props from the route. It already has a <main> and an h1.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, errors and the undo after deleting do not show.",
    "The groups and their colors are lists in roadmap-plan.ts. Change them to yours. A plan only shows when its group is in that list.",
    "Take `today` on the server, for the time zone of the person, and pass it down. Do not call new Date() while rendering, or the server and the browser disagree.",
    "Dates are text such as 2027-03-10, without a time. `end` is the last day of the plan, not the day after.",
    "When a plan moves, the ones that wait for it are pushed only as far as they have to. The rule is `push` in roadmap-plan.ts. A plan with `isFixed` is never pushed. The page shows a red line instead.",
    "One move can change many plans, and onSave is then called once for each of them, about half a second later, one call at a time for each plan and always with the newest version. Do not write the answer of the server back into the page: it would undo what people did meanwhile.",
    "`after` must not go in a circle. The page does not let people make one, but check it on the server too, because two people can add links at the same time.",
  ],
  related: ["kanban", "project-board", "drawer", "timeline", "feedback-board"],
};
