import type { ComponentDocs } from "./types";

export const agentTimeline: ComponentDocs = {
  name: "agent-timeline",
  whenToUse: ["Several AI agents that work at the same time.", "Finding out what took so long, and who waited for whom."],
  whenNotToUse: [
    "One agent with a plan. Use agent steps.",
    "What happened on which day. Use a timeline.",
    "Numbers over time. Use a line chart.",
  ],
  examples: [
    { title: "Basic", description: "Press a name to zoom to its time. Point at a bar to see what it is. Screenshots failed, so try it again.", file: "examples/agent-timeline/basic.tsx" },
    { title: "Live", description: "It plays once when you see it. While agents work, everything keeps fitting.", file: "examples/agent-timeline/live.tsx" },
  ],
  parts: [
    {
      name: "AgentTimeline",
      props: [
        { name: "agents", type: "TimelineAgent[]", description: "The agents. Each has an id, a name and spans. Give startedBy the id of the agent that started it." },
        { name: "title", type: "string", default: '"Agents"', description: "What they work on." },
        { name: "now", type: "number", description: "The time now, when you replay an old run or use the clock of your server." },
        { name: "onRunAgain", type: "(id: string) => void", description: "Shows “Try again” next to every agent that failed. Start it again, and add a new span to it." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
      ],
    },
    {
      name: "TimelineAgent",
      description: "The data of one agent, not a component.",
      props: [
        { name: "spans", type: "{ state, label?, startedAt, endedAt? }[]", description: 'What it did, oldest first. The state is "running", "waiting", "asking" or "failed". Without endedAt it is still going on.' },
        { name: "state", type: '"done" | "failed" | "skipped" | ...', description: "How it ended. By default done, when its last span has an end, or failed, when that span failed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "On a name, zooms to the time of that agent." },
    { keys: "+ / -", action: "On the bars, zooms in and out." },
    { keys: "Left / Right arrow", action: "On the bars, moves through time after zooming in." },
    { keys: "0", action: "On the bars, shows everything." },
  ],
  accessibility: [
    "Working, waiting, waiting for you and failed differ by the shape of the line or by a sign, not only by color.",
    "Screen readers get a list with every agent, who started it, and what it did when.",
    "After Try again, the focus goes to the name of the agent.",
    "Drag, pinch and Ctrl with the wheel also have buttons and keys.",
  ],
  aiNotes: [
    "All times are in milliseconds from the same clock. Do not mix times of the server and the browser.",
    "End a span before you add the next one for the same agent, or both count as going on.",
    "For an old run, set endedAt on every span. One open span makes the clock run until now.",
    "Give a try that did not work the state failed, with the reason as its label, such as Could not sign in. The row is failed until you add another span.",
    "When the agent goes on after a failed try, keep that span. People see what cost the time.",
    "Add a waiting span while an agent waits for others. Without it, the time stays empty.",
    "It does not announce changes. Put an agent status next to it when people must hear them.",
  ],
  related: ["agent-steps", "agent-status", "tool-call", "timeline", "call-summary", "agent-team"],
};
