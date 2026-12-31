import type { ComponentDocs } from "./types";

export const alertRules: ComponentDocs = {
  name: "alert-rules",
  whenToUse: ["Letting people say when a number needs their attention, such as errors, speed or cost.", "Rules that people should be able to read out loud."],
  whenNotToUse: ["Which emails somebody gets. Use the notification settings block.", "One limit for one bill. Use the spend alert block.", "Rules with many conditions. Use the workflow builder."],
  examples: [{ title: "Basic", description: "Change a limit and see how often it would have told you.", file: "examples/alert-rules/basic.tsx" }],
  parts: [
    {
      name: "AlertRules",
      props: [
        { name: "metrics", type: "AlertMetric[]", description: "What people can watch: { id, name, unit, history, step }." },
        { name: "channels", type: "AlertChannel[]", description: "Where people are told: { id, name, icon }." },
        { name: "durations", type: "{ value: number; label: string }[]", description: "How long a number has to stay over the limit, counted in values of the history." },
        { name: "period", type: "string", description: 'The time the history covers, such as "the last 24 hours".' },
        { name: "defaultRules", type: "AlertRule[]", default: "[]", description: "The rules from before: { id, metric, side, limit, lasts, channel, isOn }." },
        { name: "onSave", type: "(rules) => Promise<unknown>", description: "Saves all rules. Throw an error when it did not work." },
        { name: "title", type: "string", default: '"Alerts"', description: "The heading." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers." },
        { name: "className", type: "string", description: "For the whole block." },
      ],
    },
    { name: "findAlerts", description: "The same check without the page. Use it on your server, so the preview and the real alerts agree." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the parts of each sentence." },
    { keys: "Up / Down arrow", action: "Changes the limit, or moves in an open list." },
    { keys: "Space", action: "Turns an alert on or off." },
  ],
  accessibility: ["Every box in the sentence has a name of its own.", "The small line says in words how often it would have told you.", "Red is never alone. The number of times stands under the line."],
  aiNotes: [
    "All values in history must be the same time apart. lasts counts them: with a value every 15 minutes, 2 means 30 minutes.",
    "Check the rules on your server. This block only edits them.",
    "Write the names of metrics as they read in the middle of a sentence, in small letters.",
    "Tell people once when it starts and once when it is over, not for each value.",
  ],
  related: ["spend-alert", "notification-settings", "uptime-status", "metric-explorer"],
};
