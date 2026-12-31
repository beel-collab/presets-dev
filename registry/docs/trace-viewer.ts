import type { ComponentDocs } from "./types";

export const traceViewer: ComponentDocs = {
  name: "trace-viewer",
  whenToUse: [
    "One request that went through several services, and somebody wants to know what was slow or what broke.",
    "One run of an AI agent, with its calls to the model, to tools and to the database.",
  ],
  whenNotToUse: [
    "Showing people what an agent does while they wait. Use agent run or an agent timeline.",
    "How fast one answer was. Use generation stats.",
    "How a service did over the last weeks. Use uptime status or a metric explorer.",
  ],
  examples: [
    { title: "A request that broke", description: "It opens at the first step that failed. Use the arrow keys, or press Look closer.", file: "examples/trace-viewer/basic.tsx" },
    { title: "Slow, and one step never ended", description: "Steps at the same time, and one without an end.", file: "examples/trace-viewer/slow.tsx" },
  ],
  parts: [
    {
      name: "TraceViewer",
      props: [
        { name: "name", type: "string", description: "What was asked for, such as POST /answer." },
        { name: "spans", type: "TraceSpan[]", description: "Every step, in any order. Leave it out while you load. An empty list says that nothing was recorded." },
        { name: "note", type: "ReactNode", description: "One more fact beside the name, such as when it was." },
        { name: "defaultSelected", type: "string", description: "The id of the step people see first. By default the one that broke, or else the slowest." },
        { name: "locale", type: "string", default: '"en-US"', description: "For the times. The words are English." },
      ],
    },
    {
      name: "TraceSpan",
      description: "One step. Data, not a component.",
      props: [
        { name: "id, parent", type: "string", description: "Its own id, and the id of the step it belongs to." },
        { name: "name, service", type: "string", description: "What it does, and which part of your system did it. Each service has its color." },
        { name: "start, duration", type: "number", description: "Milliseconds. start counts from the start of the request. Without duration, the step never ended." },
        { name: "error", type: "string", description: "What went wrong, in the words of the error." },
        { name: "details", type: "Record<string, string | number | boolean>", description: "More to know, shown for the chosen step." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow, Home, End", action: "Moves through the steps." },
    { keys: "Right arrow", action: "Opens a step, or goes to the first one inside it." },
    { keys: "Left arrow", action: "Closes a step, or goes to the one around it." },
    { keys: "Enter or Space", action: "Opens or closes a step." },
  ],
  accessibility: [
    "The steps are a tree, so screen readers say the level, the name, the service, how long it took and whether it failed.",
    "A failed step has a sign and red words, not only a color.",
    "The colors of the services are written out below the steps.",
  ],
  aiNotes: [
    "start is milliseconds from the start of the request, not a date. Most tracing tools give nanoseconds since 1970: take away the start of the first span and divide by a million.",
    "The full part of a bar is the time the step worked itself. The pale part is where it waited for the steps inside it. The slowest step is the one with the most time of its own, so it is hardly ever the first line.",
    "When a step fails, the ones around it often carry the same error. The block points at the innermost one that failed first, so pass the error where it happened too.",
    "Take passwords, keys and what people wrote out of details on your server. Everybody who can open the trace can read them.",
    "It draws every open step. For more than a few hundred, send only the ones over some milliseconds.",
    "More than six services share colors. Join small ones under one name.",
  ],
  related: ["agent-run", "agent-timeline", "generation-stats", "webhook-tester", "json-viewer"],
};
