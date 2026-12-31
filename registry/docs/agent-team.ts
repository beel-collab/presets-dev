import type { ComponentDocs } from "./types";

export const agentTeam: ComponentDocs = {
  name: "agent-team",
  whenToUse: ["One job that a lead agent splits over several helpers, whose parts become one result.", "Showing who waits for whom, and which helper needs an answer or did not finish."],
  whenNotToUse: [
    "One agent with a plan. Use agent run.",
    "Many tasks that have nothing to do with each other. Use agent tasks.",
    "Finding out what took so long. Use an agent timeline.",
  ],
  examples: [
    {
      title: "Agent team",
      description: "Answer the question of Claude Code, and start the load test again when it fails. The result fills with each part.",
      file: "examples/agent-team/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AgentTeam",
      props: [
        { name: "team", type: "AgentTeamData", description: "The team as your server knows it now: id, job, state, helpers, and the title of the result. lead is { name, icon } of the agent in charge, order sets the order of the parts, and note is the last word of the lead." },
        { name: "onAnswer", type: "(helper: string, answer: AgentAnswer) => Promise<unknown>", description: "Sends the answer to the question of one helper: { text } or { allowed, reason }. Throw an error when it did not work, and people can answer again." },
        { name: "onRestart", type: "(helper: string) => Promise<unknown>", description: "Starts a failed helper again. Without it, the button is not there. Throw an error when it did not work." },
        { name: "onStop", type: "() => Promise<unknown>", description: "Stops everyone. Without it, there is no stop button. Throw an error when it did not work." },
        { name: "onContinue", type: "() => Promise<unknown>", description: "Goes on after a stop. Without it, the button is not there. Throw an error when it did not work." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times and for lists of names." },
      ],
    },
    {
      name: "TeamHelper",
      description: "The data of one helper, not a component.",
      props: [
        { name: "agent, icon", type: "string, ReactNode", description: "The agent or model that does it, such as Claude Code, and its logo." },
        { name: "usage", type: "string", description: "What it used so far, such as 11.2K tokens." },
        { name: "needs", type: "string[]", description: "The ids of the helpers that must be done first. The card says what it waits for." },
        { name: "state", type: '"waiting" | "running" | "asking" | "done" | "failed" | "skipped"', description: "What it is doing. asking needs ask, too." },
        { name: "now", type: "string", description: "What it does now, what went wrong, or what came out, in a few words." },
        { name: "steps", type: "AgentStep[]", description: "Its own steps. They open when people press the card." },
        { name: "part", type: "string", description: "What it hands in, as markdown. It shows when the state is done." },
        { name: "tries", type: "number", default: "1", description: "Counts up when it is started again." },
      ],
    },
    { name: "stagesOf", description: "In agent-team-plan.ts. Sorts helpers into stages by what they need." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from helper to helper, and into the one that is open." },
    { keys: "Enter / Space", action: "Opens or closes a helper." },
    { keys: "1 to 5", action: "In a question, chooses an answer." },
  ],
  accessibility: [
    "The line and the logos are only a picture. Each card says in words what it does and what it waits for.",
    "Every state has its own shape, and its name is read out with the name of the helper.",
    "The line of the lead is read out when its state changes, and so is the number of parts that are here.",
    "After an answer or a new try, the focus is on the helper it was for.",
    "With reduced motion, cards open and parts appear at once.",
  ],
  aiNotes: [
    "The block only shows the state. Your server decides which helper may start, and sends the whole team again after each change.",
    "Keep the ids of helpers and questions the same for the whole run. A new ask id opens the question again.",
    "part shows only when the state is done, so a half written part never looks finished.",
    "The lead has no data of its own. Its line follows from the helpers: a question first, then who works, then who failed.",
    "Helpers stand in the order in which they can start. Two to six work well.",
    "Pass now and part as short plain text. An error code from your server helps nobody.",
  ],
  related: ["agent-run", "agent-tasks", "agent-timeline", "agent-steps", "agent-status"],
};
