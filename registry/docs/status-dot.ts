import type { ComponentDocs } from "./types";

export const statusDot: ComponentDocs = {
  name: "status-dot",
  whenToUse: ["Whether a person can be reached.", "Whether an agent or a service is there, busy or working."],
  whenNotToUse: [
    "The state of a thing, such as Paid or Draft. Use a badge.",
    "Waiting for something that ends soon. Use a spinner.",
    "A count of new messages. Use a badge.",
  ],
  examples: [
    { title: "A team", description: "Each status has its own shape, so it does not need color.", file: "examples/status-dot/basic.tsx" },
    { title: "On a picture", description: "One shape turns into the next when the status changes.", file: "examples/status-dot/change.tsx" },
  ],
  parts: [
    {
      name: "StatusDot",
      props: [
        { name: "status", type: '"online" | "away" | "busy" | "offline" | "working"', description: "Sets the shape." },
        { name: "label", type: "ReactNode", description: "Other words than the name of the status, such as \"Back at 2 PM\"." },
        { name: "hideLabel", type: "boolean", default: "false", description: "Shows only the dot. Screen readers still say the label." },
        { name: "className", type: "string", description: "Change the size of the dot here, such as [&_svg]:size-4. It starts at size-3." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The status is always written, also when only the dot shows.",
    "The shapes differ: a full circle, a moon, a circle with a bar, a ring, and a ring that turns around a point.",
    "Changes are not read out, because a list of people changes all the time.",
  ],
  aiNotes: [
    "status comes from you. It does not know who is online.",
    "Only use working while something really runs. It keeps turning.",
    "On a picture, use hideLabel, put it in a relative box, and give it rounded-full bg-background p-1 for the edge.",
    "Hide the label only next to a name or where the words are close by. A new user cannot guess what a moon means.",
    "Each status has its own color. A text color in className, such as text-muted-foreground, only changes the words.",
  ],
  related: ["avatar", "badge", "spinner"],
};
