import type { ComponentDocs } from "./types";

export const onboardingChecklist: ComponentDocs = {
  name: "onboarding-checklist",
  whenToUse: ["The first three to six things in a new product, while people already use it.", "Showing where something is, by pointing at the real button."],
  whenNotToUse: [
    "A list that stays in one place on a page. Use the checklist component.",
    "Questions that people have to answer before they start. Use a step form.",
    "One page that is still empty. Use an empty state.",
  ],
  examples: [{ title: "Onboarding checklist", description: "Press “Show me” and do the step in the page. Hide the list, and bring it back with Help.", file: "examples/onboarding-checklist/basic.tsx" }],
  parts: [
    {
      name: "OnboardingChecklist",
      props: [
        { name: "steps", type: "OnboardingStep[]", description: "{ id, title, description?, done, target?, href?, label? }. target is the id of the control that does the step. Use href when it is on another page." },
        { name: "home", type: "string", description: "The id of the button that brings the list back, such as Help." },
        { name: "open", type: "boolean", description: "Whether the list is on the page, when you control it." },
        { name: "defaultOpen", type: "boolean", default: "true", description: "Whether it starts on the page." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when people hide the list, or close it at the end." },
        { name: "defaultSmall", type: "boolean", default: "false", description: "Starts as one line with the next step. On a phone it always does, so it covers nothing." },
        { name: "title", type: "string", default: '"Get started"', description: "The heading." },
        { name: "doneTitle", type: "string", default: '"You are all set"', description: "The heading when every step is done." },
        { name: "doneText", type: "string", description: "What people can do next, when every step is done." },
        { name: "className", type: "string", description: "Changes where it sits. It is fixed at the bottom right without it." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the steps, “Show me” and Later." },
    { keys: "Enter on “Show me”", action: "Puts the focus on the control that does the step, so people can go on typing." },
    { keys: "Escape", action: "Takes the ring away. The focus stays on the control." },
  ],
  accessibility: [
    "The focus goes with the ring to the control. When the list is hidden, the focus goes to the button that brings it back.",
    "Screen readers hear when a step is done, also while the list is small.",
    "With less motion, the ring and the list are at their place at once.",
  ],
  aiNotes: [
    "done has to come from your data, such as whether a project exists. Pressing “Show me” does not finish a step.",
    "Put the id from target on the control itself: the input, the select trigger or the switch. If the id is not on the page, “Show me” does nothing.",
    "Put a button in your header or help menu with the id from home. It has to be on the page all the time, and it sets open to true.",
    "Nothing is saved. Save it in onOpenChange, so the list stays away the next time.",
    "It is fixed to the window. In a box of its own, pass className=\"absolute\" and give the box position relative, like the example.",
    "Render it once, in the layout, so it stays when people go to another page.",
  ],
  related: ["checklist", "step-form", "empty-state", "app-sidebar", "onboarding-survey"],
};
