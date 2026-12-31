import type { ComponentDocs } from "./types";

export const agentSteps: ComponentDocs = {
  name: "agent-steps",
  whenToUse: [
    "The plan of an AI agent, and how far it is.",
    "Letting people change the plan before the agent starts.",
  ],
  whenNotToUse: [
    "What the agent did, without a plan. Use tool calls.",
    "Several agents at the same time. Use an agent timeline.",
    "One short line that is always visible. Use an agent status.",
  ],
  examples: [
    { title: "Basic", description: "People change the plan, ask for a new one, or start it. The rows stay where they are.", file: "examples/agent-steps/basic.tsx" },
    { title: "Steps inside steps", file: "examples/agent-steps/nested.tsx" },
    { title: "Forty steps", description: "Only the steps around the current one show. The others are one press away.", file: "examples/agent-steps/long.tsx" },
  ],
  parts: [
    {
      name: "AgentSteps",
      props: [
        { name: "steps", type: "AgentStep[]", description: "The steps, in order. Each has an id and a title. The rest is optional: status, detail, startedAt, endedAt, steps." },
        { name: "title", type: "string", default: '"Plan"', description: "What the plan is for." },
        { name: "goal", type: "string", description: "What comes out in the end, and what the agent will not do. Helps people to decide." },
        { name: "draft", type: "boolean", default: "false", description: "People can edit, reorder, add and remove steps." },
        { name: "onStepsChange", type: "(steps: AgentStep[]) => void", description: "Called with all steps after each change to a draft. Needed when draft is on." },
        { name: "visible", type: "number", default: "7", description: "How many steps show at once in a long plan." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
        { name: "children", type: "ReactNode", description: "Goes below the steps, at the end of the line. Such as a button that asks for changes, and one that starts the plan." },
      ],
    },
    {
      name: "AgentStep",
      description: "The data of one step, not a component.",
      props: [
        { name: "status", type: '"waiting" | "running" | "asking" | "done" | "failed" | "skipped"', default: '"waiting"', description: "Asking means it waits for a person." },
        { name: "detail", type: "string", description: "What happens right now, or what came out." },
        { name: "startedAt, endedAt", type: "number", description: "In milliseconds, as Date.now() gives them." },
        { name: "steps", type: "AgentStep[]", description: "Smaller steps. They show while their step works, or when it failed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In a draft, adds a step below. On a step with smaller steps, opens or closes it." },
    { keys: "Backspace", action: "In an empty step of a draft, removes it." },
    { keys: "Up / Down arrow", action: "On the dots of a draft step, moves it." },
    { keys: "Alt + Up / Down arrow", action: "Moves the step you are typing in." },
  ],
  accessibility: [
    "The steps are a numbered list. The state is said in words before each title, and each state has its own shape.",
    "The current step has aria-current. Screen readers hear each new step once.",
    "Dragging is never needed. Moves are announced with the new place.",
    "After removing a step, the cursor goes to the step before it.",
  ],
  aiNotes: [
    "Give each step a stable id. The index does not work, because people can reorder a draft.",
    "In draft mode you must keep the steps in state and set them in onStepsChange, or typing does nothing.",
    "People can leave a step empty. Filter out steps without a title before you send the plan to the agent.",
    "Send the edited steps to the agent, not your first version.",
    "Offer two ways on under a draft: start it, or say what should be different. Put the main one last.",
    "Say in goal what the agent does not do, such as Nothing gets booked. That is what people look for before they agree.",
    "Use detail for what happens now, such as Product 212 of 480. Keep the title the same from start to end.",
    "Smaller steps cannot be edited in a draft. They move and go away with their step.",
  ],
  related: ["tool-call", "approval", "agent-status", "agent-timeline"],
};
