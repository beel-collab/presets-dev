import type { ComponentDocs } from "./types";

export const projectBoard: ComponentDocs = {
  name: "project-board",
  whenToUse: ["A team that runs many projects at the same time, and wants to see in one view who leads what, how far it is and what needs help."],
  whenNotToUse: [
    "The tasks inside one project. Use the kanban.",
    "Plans on a time line, with things that wait for each other. Use the roadmap.",
    "One project with its own page. Use the page header with a checklist.",
  ],
  examples: [{ title: "Project board", file: "examples/project-board/basic.tsx" }],
  parts: [
    {
      name: "ProjectBoard",
      description: "The whole page.",
      props: [
        { name: "today", type: "string", description: 'The day it is for the person, such as "2027-03-17". It decides what is late.' },
        { name: "me", type: "string", description: "The name of the person who is signed in. It is on new projects and updates." },
        { name: "leads", type: "string[]", description: "The names of everyone who can lead a project." },
        { name: "projects", type: "Project[]", description: "The projects to start with, read once when loading is over. Leave it out while you load them. An empty list says that there are no projects yet." },
        { name: "company, logo, links, bottomLinks, current, user, accountLinks, onSignOut", type: "SidebarLayout props", description: "The menu on the left. Pass the same ones as on your other pages. Without links there is no menu, for a page that already stands inside your own frame." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes in the list, also when projects is missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. The page then shows a message with a button that calls it." },
        { name: "onSave", type: "(id, project?) => Promise<void>", description: "Saves one project. Without a project, it was deleted. Throw an error when it did not work: the change stays on the page, and a message says so, with a button to try again." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Goes through the projects. The panel beside the list follows." },
    { keys: "Home / End", action: "Goes to the first or the last project." },
    { keys: "Enter", action: "Goes into the panel of the project, or opens the sheet on small screens." },
    { keys: "Esc", action: "Goes from the panel back to the list, and closes the sheet." },
    { keys: "Cmd or Ctrl + Enter", action: "Posts the update people are writing." },
  ],
  accessibility: [
    "Every state has its own color, icon and name, and the words beside a bar say what is missed, so nothing depends on color.",
    "When a change moves a project to another group, the focus stays where people were.",
    "After a project is deleted, the focus goes to the next one, and the message has an Undo button.",
  ],
  aiNotes: [
    "Show it as the whole page: return <ProjectBoard … /> with its props from the route. It already has a <main> and an h1. Pass links for the menu on the left, and leave them out inside a SidebarLayout of your own.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, errors and the undo after deleting do not show.",
    "Late, At risk and On track are not saved anywhere. healthOf in project-board-state.ts works them out from the milestones and the date. Change the rule there, and do not add a second field that can disagree with it.",
    "Take `today` on the server, for the time zone of the person, and pass it down. Do not call new Date() while rendering.",
    "onSave is called about half a second after a change, one call at a time for each project, always with the newest version. Do not write the answer of the server back into the list: it would undo what people did meanwhile.",
  ],
  related: ["kanban", "drawer", "progress", "timeline"],
};
