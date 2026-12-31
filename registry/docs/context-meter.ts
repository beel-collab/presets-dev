import type { ComponentDocs } from "./types";

export const contextMeter: ComponentDocs = {
  name: "context-meter",
  whenToUse: ["Showing how much of an AI model's memory (its context window) a chat takes, and what fills it.", "Warning people before old messages are left out."],
  whenNotToUse: ["What the cache saved on each request. Use prompt cache.", "One number out of a maximum, such as storage. Use a gauge.", "How far a task is. Use progress."],
  examples: [
    { title: "Watch it fill", description: "200 squares. Send, attach a file, and compact the chat when it gets full.", file: "examples/context-meter/basic.tsx" },
    { title: "As a bar", description: "Nearly full, with something to do about it.", file: "examples/context-meter/bar.tsx" },
    { title: "In a prompt field", description: "A small ring that opens the whole meter.", file: "examples/context-meter/button.tsx" },
  ],
  parts: [
    {
      name: "ContextMeter",
      props: [
        { name: "limit", type: "number", description: "How many tokens the model can keep in mind." },
        { name: "parts", type: "{ name: string; value: number }[]", description: "What fills it, in tokens. Keep the order the same. Names must differ." },
        { name: "label", type: "string", default: '"Memory"', description: "The name of the meter." },
        { name: "view", type: '"bar" | "grid"', default: '"bar"', description: "A grid shows 200 squares in shades of one color. Each square stands for the same number of tokens." },
        { name: "warnAt", type: "number", default: "0.8", description: "From this share on, the warning and the children show." },
        { name: "warning", type: "ReactNode", description: "Your own words for the warning." },
        { name: "children", type: "ReactNode", description: "What people can do when it is nearly full, such as a button." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the numbers." },
      ],
    },
    { name: "ContextMeterButton", description: "A small ring with the share. It takes the same props and opens the meter in a popover." },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the ring, opens the meter." },
    { keys: "Esc", action: "Closes it." },
  ],
  accessibility: [
    "It is a meter with its value in words, such as 48,200 of 128,000 tokens, 37%.",
    "The parts differ by color, with a gap in between, and each has its name and number in the list.",
    "In the grid, people can point at a square to see which part it belongs to. All numbers are in the list too.",
    "The warning is said once when it shows up.",
  ],
  aiNotes: [
    "Use the token counts your AI service returns. Do not count letters or words.",
    "Count everything that is sent with the next message, also instructions, tools and files.",
    "The buttons are yours. It does not shorten or delete anything by itself.",
    "The default warning says that the oldest messages are left out. Change it when your app does something else.",
    "Use the grid where the memory is the topic, such as a side panel. In a prompt field, use ContextMeterButton.",
    "In the grid, put the part that grows last, such as the chat. Then the new squares come at the end.",
    "limit belongs to the model. Update it when people pick another model.",
  ],
  related: ["prompt-cache", "model-picker", "prompt-input", "gauge", "progress"],
};
