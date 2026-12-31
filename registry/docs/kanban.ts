import type { ComponentDocs } from "./types";

export const kanban: ComponentDocs = {
  name: "kanban",
  whenToUse: ["The work of one project, when tasks go through the same steps and people want to see where each one is."],
  whenNotToUse: [
    "All projects of a team in one view. Use the project board.",
    "Plans with a start, an end and things that wait for each other. Use the roadmap.",
    "One short list that people put in order. Use the sortable list.",
  ],
  examples: [{ title: "Kanban", file: "examples/kanban/basic.tsx" }],
  parts: [
    {
      name: "Kanban",
      description: "The whole page.",
      props: [
        { name: "project", type: "string", description: "The name of the project, at the top." },
        { name: "current", type: "string", description: "The address of this page, so the sidebar can mark its link." },
        { name: "today", type: "string", description: 'The day it is for the person, such as "2027-01-14". It decides what is late.' },
        { name: "people", type: "string[]", description: "The names of everyone who can do a task." },
        { name: "tasks", type: "Task[]", description: "The tasks to start with, read once when loading is over. Their order is the order on the board. Leave it out while you load them. An empty list says that there are no tasks yet." },
        { name: "user, accountLinks, pages, workspaces, workspaceLinks", type: "AppSidebar props", description: "The person who is signed in, your pages, and the workspaces with their projects. They go to the app sidebar." },
        { name: "onSaveFavorites, onSignOut", type: "AppSidebar props", description: "What the app sidebar calls. Throw an error when it did not work." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes in the columns, also when tasks is missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. The page then shows a message with a button that calls it." },
        { name: "onSave", type: "(id, task?, above?) => Promise<void>", description: "Saves one task and the id of the task above it. Without a task, it was deleted. Throw an error when it did not work: the change stays on the page, and a message says so, with a button to try again." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Go to other cards, also in the columns next to it." },
    { keys: "Enter", action: "Opens the task." },
    { keys: "Space", action: "Lifts the card. The arrow keys then move it, Space puts it down and Esc puts it back." },
    { keys: "Tab", action: "From a card to its menu, which can also move and delete it." },
    { keys: "Cmd or Ctrl + Z", action: "Undoes the last change. With Shift, it does it again." },
  ],
  accessibility: [
    "Everything that dragging does can also be done with the keys, with the menu of a card, and in the open task.",
    "Every step of a move is announced, such as “Review, 2 of 3”.",
    "After a card moves, the focus stays on it. After it is deleted, the focus goes to the next card.",
    "People who asked for less motion see cards at their new place at once.",
  ],
  aiNotes: [
    "Show it as the whole page: return <Kanban … /> with its props from the route. It already has a <main> and an h1.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, errors and the undo after deleting do not show.",
    "The columns and the kinds of work are lists in kanban-state.ts, with the color of each one. Change them to yours.",
    "Take `today` on the server, for the time zone of the person, and pass it down. Do not call new Date() while rendering, or the server and the browser disagree.",
    "onSave is called about half a second after a change, one call at a time for each task, always with the newest version. Do not write the answer of the server back into the board: it would undo what people did meanwhile.",
    "`above` is the id of the task above in the column, not a position number. Save an order that survives when two people move cards at the same time, such as a rank between two neighbors.",
    "A column limit is only a hint. The number turns orange when there are more tasks, but people can still put cards there.",
  ],
  related: ["app-sidebar", "sortable-list", "drawer", "toast", "layout-switch"],
};
