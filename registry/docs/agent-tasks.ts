import type { ComponentDocs } from "./types";

export const agentTasks: ComponentDocs = {
  name: "agent-tasks",
  fullPage: true,
  whenToUse: ["The main page of a product where people give work to AI agents and come back later."],
  whenNotToUse: [
    "Only one task. Use agent run.",
    "A list of single decisions, without the work around them. Use an approval queue.",
    "One agent that starts other agents. Use an agent timeline.",
  ],
  examples: [
    {
      title: "Agent tasks",
      description: "Two tests failed in the open task: the step says why, and the check has its log. Try again, or open a task above and answer it.",
      file: "examples/agent-tasks/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AgentTasks",
      props: [
        { name: "tasks", type: "AgentTask[]", description: "Leave it out while you load. Every task as your server knows it now, newest first. The same data as in agent run, with a short title and unseen. Give each task its agent: { name, icon, place }, and its change when it has one." },
        { name: "tasks[].change", type: "TaskChange", description: "What it changed in the code: added, removed, files, branch, pull ({ number, href, state }) and checks ({ name, state, detail, href }). It is in the row and under the open task." },
        { name: "onNew", type: "(task: string) => Promise<string>", description: "Starts a task and gives back its id, to open it. Throw an error when it did not work, and the text comes back. Without it there is no New task button." },
        { name: "onAnswer", type: "(id: string, answer: AgentAnswer) => Promise<unknown>", description: "Sends { text } for a question, or { allowed, reason } for an approval. Throw an error when it did not work, and people can answer again." },
        { name: "onStop, onContinue, onRestart", type: "(id: string) => Promise<unknown>", description: "Continue goes on after a stop, or tries the failed step again. Restart begins again. The buttons are only there when you pass them. Throw an error when it did not work." },
        { name: "onSeen", type: "(id: string) => void", description: "Called when people open a task with unseen. Save it, and set unseen to false." },
        { name: "defaultOpen", type: "string", description: "The id of the task that is open at the start, such as from the address of the page. On a phone it opens over the list." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when tasks is missing." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
        { name: "className", type: "string", description: "It is as high as the screen. Give it another height here, such as h-full." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "In the list: moves to the task before or after." },
    { keys: "Home / End", action: "In the list: moves to the first or last task." },
    { keys: "Enter", action: "Opens the task and moves into it." },
    { keys: "Escape", action: "In a task: goes back to its row in the list." },
    { keys: "1 to 9, Y, N", action: "Answers the question of the open task, while the focus is on it." },
  ],
  accessibility: [
    "The list is one stop for Tab. The arrows move inside it.",
    "When a task that is not open gets done, fails or needs an answer, it is read out.",
    "On phones a task covers the list. Going back puts the focus on the same row, and the list is still scrolled to it.",
    "Each state has its own shape and is said in words.",
  ],
  aiNotes: [
    "Pass tasks from your server and keep them up to date. The component only remembers which one is open.",
    "Pass an empty list when there are no tasks. Without tasks the gray shapes stay.",
    "Give each task a stable id. The row glides to its new group only when the id stays the same.",
    "title is for the list and should be a few words. task is the full text of the person.",
    "Set unseen when a task gets done or needs an answer, and take it away in onSeen.",
    "The open task is an agent-run. Read its notes for ask, error and result.",
    "The open task is not in the address of the page. Read the id from the address into defaultOpen, and connect openId in agent-tasks.tsx to your router if people should be able to share it.",
    "Take added, removed and the checks from your code host, not from what the agent says about its own work.",
  ],
  related: ["agent-run", "approval-queue", "agent-status", "agent-team", "agent-schedules"],
};
