import type { ComponentDocs } from "./types";

export const uptimeStatus: ComponentDocs = {
  name: "uptime-status",
  whenToUse: ["The public page that tells customers what works right now, and what went wrong lately."],
  whenNotToUse: [
    "The AI services your app depends on, in a small list. Use provider status.",
    "One short message inside your app. Use a banner.",
    "Activity by day, such as posts or orders. Use an activity heatmap.",
  ],
  examples: [
    {
      title: "Uptime status",
      description: "Point at a day, and every service says what it did then. Press a day with a problem to read about it.",
      file: "examples/uptime-status/basic.tsx",
    },
  ],
  parts: [
    {
      name: "UptimeStatus",
      props: [
        { name: "services", type: "Service[]", description: "What people use, each with an id and a name. since is the first day it was watched." },
        { name: "incidents", type: "Incident[]", description: "The problems, the newest first. One without an end is still going on." },
        { name: "now", type: "string", description: "When the services were last checked, as an ISO time in UTC. It is also the last day of the history." },
        { name: "days", type: "number", default: "90", description: "How many days the history shows." },
        { name: "locale", type: "string", default: '"en-US"', description: "How dates are written." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left and Right", action: "On the line above the services: goes one day back or forward." },
    { keys: "Home and End", action: "Goes to the first or the last day." },
    { keys: "Enter", action: "Goes to the problem of that day." },
  ],
  accessibility: [
    "The bars are hidden from screen readers. The line above them is a slider that reads out what happened on each day.",
    "Down, slow and good differ by shape and height, not only by color.",
    "Going to a problem moves the focus to it.",
  ],
  aiNotes: [
    "services, incidents and now are needed. now is the time of your last check, not of the visit: when your checks stop, people see an old time. The example uses a fixed time.",
    "The bars, the percentages and the title all come from incidents. Do not work them out somewhere else.",
    "Only down counts against the uptime. Slow does not. Two problems at the same time count once.",
    "All times are UTC, also the start and end of a day.",
    "Everything is in the page without JavaScript. Host this page away from the services it reports on, or it goes down with them.",
    "It does not update by itself. Load the page again, or pass new data.",
    "The title says Everything works when no incident is open. So add the incident first when something breaks, by hand or from your monitoring. When you cannot load the incidents, show an error and not this block with an empty list.",
  ],
  related: ["provider-status", "activity-heatmap", "banner", "changelog", "status-dot", "release-checklist"],
};
