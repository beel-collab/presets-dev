import type { ComponentDocs } from "./types";

export const promptInput: ComponentDocs = {
  name: "prompt-input",
  whenToUse: ["The box where people write to an AI.", "A chat with people, when it needs files, commands or names."],
  whenNotToUse: ["A field in a form. Use a textarea.", "Finding something. Use a search field."],
  examples: [
    { title: "Basic", description: "A draft with two files. Type / or @, paste a picture, or drop a file on it.", file: "examples/prompt-input/basic.tsx" },
    { title: "The start of a chat", description: "Each idea writes the start of a message. People finish it.", file: "examples/prompt-input/start.tsx" },
    { title: "When sending fails", description: "The text comes back, so nobody has to write it twice.", file: "examples/prompt-input/failed.tsx" },
  ],
  parts: [
    {
      name: "PromptInput",
      props: [
        { name: "onSend", type: "({ text, files, command?, mentions }) => unknown", description: "Called when people send. When the promise it returns fails, the text and files come back." },
        { name: "busy", type: "boolean", default: "false", description: "The AI is answering. The send button turns into stop." },
        { name: "onStop", type: "() => void", description: "Called when people press stop." },
        { name: "commands", type: "{ name, description? }[]", description: "The list after a / at the start of the text." },
        { name: "mentions", type: "{ name, description? }[]", description: "The list after an @." },
        { name: "files", type: "{ accept?, max?, maxSize? }", description: "Lets people add files. Use {} for the limits of 10 files of 10 MB each." },
        { name: "defaultFiles", type: "File[]", description: "Files that are already in the box, such as from a saved draft." },
        { name: "value, defaultValue, onValueChange", type: "string, string, (value: string) => void", description: "The text, when you control it or give it a start." },
        { name: "placeholder", type: "string", default: '"Ask anything"', description: "Shows while the box is empty." },
        { name: "label", type: "string", default: '"Message"', description: "Names the box for screen readers." },
        { name: "children", type: "ReactNode", description: "Tools in the bottom row, such as PromptToggle, a model picker or voice input." },
      ],
    },
    {
      name: "PromptToggle",
      props: [
        { name: "pressed, defaultPressed, onPressedChange", type: "boolean, boolean, (pressed: boolean) => void", description: "Whether it is on for this message." },
        { name: "children", type: "ReactNode", description: "An icon and one or two words, such as Web." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Sends. With a list open it picks the marked option." },
    { keys: "Shift + Enter", action: "Makes a new line." },
    { keys: "Up / Down arrow", action: "Moves through an open list." },
    { keys: "Tab", action: "Picks the marked option when a list is open." },
    { keys: "Esc", action: "Closes the list." },
  ],
  accessibility: [
    "On phones Enter makes a line, because there is no Shift + Enter. The button sends.",
    "Enter does not send while people write Japanese, Chinese or Korean.",
    "Problems with files and sending are read out.",
    "After removing a file, focus goes to the next file, or to the text.",
    "Everything that works by dropping also works with the add button.",
  ],
  aiNotes: [
    "Return the promise of your request from onSend, and let it fail when the message did not arrive. That is what brings the text back. Do not catch the error first.",
    "The box is empty as soon as people send. Do not clear value yourself.",
    "Set busy while the answer arrives. People can still type, but Enter does not send until busy is false.",
    "Files are real File objects. Upload them in onSend. The box does not upload anything.",
    "maxSize and accept only help people. Check both again on your server.",
    "mentions holds names from your list that are in the text. Names must be different from each other.",
    "To put a tool next to the send button, give it className=\"ms-auto\".",
    "Use PromptToggle for something people turn on for a message, such as a search on the web. Keep its state yourself and read it in onSend.",
    "Keep the bottom row short: at most one or two toggles and one choice.",
  ],
  related: ["chat-thread", "voice-input", "model-picker", "textarea", "message", "emoji-picker", "mention-input", "prompt-editor"],
};
