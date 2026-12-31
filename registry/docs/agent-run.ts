import type { ComponentDocs } from "./types";

export const agentRun: ComponentDocs = {
  name: "agent-run",
  whenToUse: ["The page of one task that an AI agent works on for a minute or longer, and that may need answers on the way."],
  whenNotToUse: [
    "A conversation. Use AI chat.",
    "A list of many tasks. Use agent tasks, which opens this for one of them.",
    "Several agents that work together. Use an agent timeline.",
  ],
  examples: [
    {
      title: "Agent run",
      description: "Answer the question and see the rest of the work. The steps fold away when the result comes in.",
      file: "examples/agent-run/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AgentRun",
      props: [
        { name: "run", type: "AgentRunData", description: "The run as your server knows it now: { id, task, agent, state, steps, ask, error, result, files, startedAt, endedAt }. agent is { name, icon, place }: who works on it, and where." },
        { name: "onAnswer", type: "(answer: AgentAnswer) => Promise<unknown>", description: "Sends { text } for a question, or { allowed, reason } for an approval. Throw an error when it did not work, and people can answer again." },
        { name: "onStop", type: "() => Promise<unknown>", description: "Stops the run. Without it there is no stop button. Throw an error when it did not work." },
        { name: "onContinue", type: "() => Promise<unknown>", description: "Goes on after a stop, or tries the failed step again. Without it these buttons are not there. Throw an error when it did not work." },
        { name: "onRestart", type: "() => Promise<unknown>", description: "Starts the same task from the beginning. Without it the button is not there. Throw an error when it did not work." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
      ],
    },
    {
      name: "AgentAsk",
      description: "The data of what the agent needs, not a component.",
      props: [
        { name: "kind", type: '"question" | "approval"', description: "A question has options and a text field. An approval shows what will happen and asks for a yes or no." },
        { name: "question, options, placeholder", type: "string, { label, detail }[], string", description: "For a question. People can always write their own answer." },
        { name: "title, description, content, allowLabel, destructive", type: "string, string, ReactNode, string, boolean", description: "For an approval. Put everything that goes out in content." },
      ],
    },
  ],
  keyboard: [
    { keys: "1 to 9", action: "Presses an answer, while the focus is on the question and not in the text field." },
    { keys: "Y / N", action: "Allows or refuses, while the focus is on the approval. Y does not work for things that cannot be undone." },
    { keys: "Enter", action: "In the text field: sends your own answer." },
  ],
  accessibility: [
    "The state of the run is read out when it changes, and so is each new question.",
    "After an answer, stop, or try again, the focus is on the state of the run. When the next question comes, the focus moves to it, but only for people who are already in the run.",
    "Every state has its own shape and its own word.",
    "Keys do nothing in the first moment after a question shows up, so nobody answers by accident.",
  ],
  aiNotes: [
    "Pass run from your server and update it as the run goes on. The component keeps no copy, so a page that is opened later shows the same thing.",
    "Give each ask its own id. A new id is a new question, and the same id keeps what people typed.",
    "After an answer, take ask away and set state to running. The card stays, with its buttons off, until you do.",
    "The steps fold as soon as result has its first words. Send result only when you have something to read, not notes about the work.",
    "Put the reason into error in words that help, such as The mail server did not answer. A failed step also needs status failed.",
    "Stop only calls onStop. Your server has to end the work and set state to stopped.",
  ],
  related: ["agent-tasks", "agent-steps", "approval", "agent-status", "agent-team"],
};
