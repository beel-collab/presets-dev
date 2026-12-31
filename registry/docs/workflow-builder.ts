import type { ComponentDocs } from "./types";

export const workflowBuilder: ComponentDocs = {
  name: "workflow-builder",
  whenToUse: [
    "People build their own automation: something starts it, then steps run one after another, and some of them ask an AI.",
    "They want to try it before it counts, and see later what happened in each run.",
  ],
  whenNotToUse: [
    "Showing what an agent does right now. Use agent run.",
    "Work an agent does again and again at a time, described in one text. Use agent schedules.",
    "Writing and testing one prompt. Use a prompt editor.",
    "Steps that split into many paths. This is one line of steps, which can end early.",
  ],
  examples: [
    { title: "Workflow", description: "Press Test, add a step with a plus, or choose another run. The switch shows it while it loads, empty, and when loading failed.", file: "examples/workflow-builder/basic.tsx" },
    { title: "A run that failed", description: "The step that broke says why.", file: "examples/workflow-builder/broken.tsx" },
    { title: "Nothing yet", description: "It asks what starts the workflow.", file: "examples/workflow-builder/empty.tsx" },
  ],
  parts: [
    {
      name: "WorkflowBuilder",
      props: [
        { name: "name", type: "string", description: "The title." },
        { name: "steps", type: "WorkflowStep[]", description: "The saved steps in order, each with id, kind and values. Leave it out while you load." },
        { name: "failed", type: "boolean", default: "false", description: "The steps did not load. Nobody can change them then." },
        { name: "onRetry", type: "() => void", description: "Loads the steps again. Without it, there is no button for that." },
        { name: "kinds", type: "WorkflowKind[]", description: "The kinds of steps people can add. At least one needs starts." },
        { name: "onSave", type: "(steps, ready) => Promise", description: "Saves the steps. ready is false while one is not finished. Throw an error when it was not saved." },
        { name: "onTest", type: "(steps, report, signal) => Promise", description: "Tries the steps as they are now. Call report({ step, state, seconds, text, gives }) when each step starts and ends, and resolve at the end. Without it, there is no Test button." },
        { name: "runs", type: "WorkflowRun[]", description: "Runs that are over, newest first: id, label and results. The newest one shows first." },
        { name: "defaultOpen", type: "string", description: "The id of the step that is open at the start." },
        { name: "locale", type: "string", default: '"en-US"', description: "For the seconds." },
      ],
    },
    {
      name: "WorkflowKind",
      description: "One kind of step. Data, not a component.",
      props: [
        { name: "id, name, about, icon, tint", type: "string, string, string, ReactNode, tint", description: "How it looks in the list and on the step." },
        { name: "starts", type: "boolean", default: "false", description: "It starts the workflow. It only stands at the top, and it does not move." },
        { name: "fields", type: "WorkflowField[]", description: "What people fill in: id, label and type, which is text, long, choice or result. A field is required unless it is optional. Fields with short make up the line on the closed step." },
        { name: "gives", type: "{ id, name }[]", description: "What later steps can use, such as the text of the email." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On a step: opens or closes it. On a plus: opens the list of steps." },
    { keys: "Space on the handle", action: "Picks a step up. Up and Down arrow move it, Space puts it down, Escape puts it back." },
    { keys: "@", action: "In a text field: lists what the earlier steps give." },
  ],
  accessibility: [
    "After adding a step, the focus is in its first field. After removing one, it is on Undo.",
    "The state of a step has its own shape and is said in words, so it does not need the color.",
    "The test says which step it is at, and how it ended.",
  ],
  aiNotes: [
    "values hold plain text with {{step.give}} in it, such as {{mail.text}}. Replace them on your server before a step runs. Put the text of an email into a prompt as data, because it can hold instructions from a stranger.",
    "Do not make up results. report has to come from your server, for example over a stream. Pass the signal to fetch, so Stop really stops.",
    "A test runs the real steps. Decide what a step that sends or pays does in a test, and say it in its text.",
    "Do not run a workflow that was saved with ready false. isReady in workflow-builder-values.ts checks the same on your server.",
    "Changing a step takes away the results from that step on, because they are not true any more. A change also stops the test.",
    "Keep the id of a step for its whole life. Results and {{step.give}} point at it.",
    "kinds has icons in it, so it is code in your app. Only steps and runs come from your database.",
  ],
  related: ["agent-run", "agent-schedules", "prompt-editor", "mention-input", "sortable-list"],
};
