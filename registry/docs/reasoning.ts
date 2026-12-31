import type { ComponentDocs } from "./types";

export const reasoning: ComponentDocs = {
  name: "reasoning",
  whenToUse: ["Showing what an AI thinks before it answers.", "Making a long wait easier, because people see that something happens."],
  whenNotToUse: [
    "The AI does things one after the other, such as searching and editing files. Use agent steps.",
    "Hiding extra details of your own. Use an accordion.",
  ],
  examples: [
    { title: "Basic", description: "Press the button. It opens while it works and folds when the answer starts.", file: "examples/reasoning/basic.tsx" },
    { title: "In a message", file: "examples/reasoning/in-message.tsx" },
  ],
  parts: [
    {
      name: "Reasoning",
      props: [
        { name: "text", type: "string", description: "The thoughts, as markdown. Pass all of it each time more arrives." },
        { name: "working", type: "boolean", default: "false", description: "It is still thinking." },
        { name: "seconds", type: "number", description: "How long it took. Without it the time is counted on the page while it works." },
        { name: "defaultOpen", type: "boolean", description: "Whether it starts open. Then it no longer opens or folds by itself." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language of the time." },
        { name: "children", type: "ReactNode", description: "Shown instead of the text." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens or closes it." },
    { keys: "Up / Down arrow", action: "Scrolls the thoughts while they arrive, when they have focus." },
  ],
  accessibility: [
    "The button says whether it is open, and how long it took.",
    "Thoughts are not read out by themselves.",
    "It never closes while the mouse is on the text, and never against a choice people made.",
  ],
  aiNotes: [
    "Set working to false when the first word of the answer arrives, not when the whole answer is done.",
    "Save the time and pass it as seconds for old messages. Without it, they say Thoughts instead of a time.",
    "While it is closed and working, the button shows the last line that is a heading or all bold.",
    "Give it a key when the same place shows another answer, so the choice to open it does not carry over.",
    "Do not show thoughts your AI service asks you to keep hidden. Leave text empty then. The button still shows that it works.",
  ],
  related: ["message", "agent-steps", "text-shimmer", "markdown"],
};
