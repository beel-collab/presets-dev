import type { ComponentDocs } from "./types";

export const agentHandoffs: ComponentDocs = {
  name: "agent-handoffs",
  whenToUse: ["Work that goes from one agent to the next, and in the end to a person.", "Showing later why the work moved on, and what each one got."],
  whenNotToUse: ["One agent that works through a plan. Use agent steps.", "Several agents that work at the same time. Use the agent team block.", "A quick look at what one agent does now. Use agent status."],
  examples: [
    { title: "Basic", description: "The line fills when the work moves on. The one with the ring has it now.", file: "examples/agent-handoffs/basic.tsx" },
    { title: "One agent could not finish", file: "examples/agent-handoffs/failed.tsx" },
  ],
  parts: [
    {
      name: "AgentHandoffs",
      props: [
        { name: "title", type: "string", description: "What the work is about." },
        { name: "stops", type: "HandoffStop[]", description: "Who has the work, in order: { id, name, icon, role, state, detail, startedAt, endedAt, handoff }." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
      ],
    },
    {
      name: "Handoff",
      description: "What one stop gave to the next one.",
      props: [
        { name: "reason", type: "string", description: "Why the work moved on, in one short sentence." },
        { name: "items", type: "{ label: string; icon?: ReactNode }[]", description: "What went along, such as files, notes or a branch." },
      ],
    },
  ],
  keyboard: [],
  accessibility: ["Screen readers hear who has the work after each move. They do not hear every new detail.", "Each state has its own shape and a name.", "With reduced motion the line is full at once."],
  aiNotes: [
    "Give a stop its handoff only when the work has really moved on. The first stop without one is the one that has the work.",
    "When an agent gets the work a second time, add a new stop with a new id. Do not change the old one.",
    "Write the reason for a person: say what was decided, not which function was called.",
    "The words for the states are in agent-state.tsx. Change them there for another language.",
  ],
  related: ["agent-steps", "agent-status", "agent-team", "approval"],
};
