import type { ComponentDocs } from "./types";

export const codeSuggestion: ComponentDocs = {
  name: "code-suggestion",
  whenToUse: ["Short code that people write in your app, with an AI that writes along: a formula, a rule, a query, a small script.", "Showing a change before people take it, in the place where it goes."],
  whenNotToUse: [
    "Changes that are finished and wait for a review. Use a code diff.",
    "Code that nobody edits. Use a code block.",
    "Whole projects with thousands of lines. Use a full code editor.",
    "Normal text. Use an AI writer.",
  ],
  examples: [
    { title: "Several changes", description: "Go through them with the arrows. Take one, or all together.", file: "examples/code-suggestion/basic.tsx" },
    { title: "While people write", description: "Click into the code and press Tab. Or type “ = goods”, and the rest stays.", file: "examples/code-suggestion/writing.tsx" },
    { title: "Change a line", description: "The old line and the new ones stand below each other until you decide.", file: "examples/code-suggestion/change.tsx" },
  ],
  parts: [
    {
      name: "CodeSuggestion",
      description: "The editor. Give it a height or a largest height in className for long code.",
      props: [
        { name: "file", type: "string", description: "The file name, above the code." },
        { name: "suggest", type: "({ before, after, signal }) => Promise<string | CodeEdit | CodeEdit[] | null>", description: "Called when people stop typing. Give back the text that comes next, a CodeEdit further down, several of them, or null for nothing. Throw an error when it did not work." },
        { name: "defaultValue", type: "string", description: "The code at the start." },
        { name: "value", type: "string", description: "The code, when you control it." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when the code changes. A suggestion is not in it before people take it." },
        { name: "defaultSuggestion", type: "CodeEdit | CodeEdit[]", description: "A suggestion that is there from the start. Several of them become a list that people go through." },
        { name: "delay", type: "number", default: "400", description: "How long people have to stop typing, in milliseconds." },
        { name: "lang", type: "string", description: "Such as ts, python, css or bash. Taken from the file name when left out." },
        { name: "onAnswer", type: '(answer: "taken" | "word" | "refused", suggestion: CodeEdit) => void', description: "To learn which suggestions are good." },
        { name: "...props", type: 'ComponentProps<"figure">', description: "Everything else is passed through." },
      ],
    },
    {
      name: "CodeEdit",
      description: "A type. It trades the text between two places for a new one.",
      props: [
        { name: "from", type: "number", description: "Where it starts, counted in characters from the start of the code." },
        { name: "to", type: "number", description: "Where the old text ends. The same as from when it only adds." },
        { name: "text", type: "string", description: "The new text. Empty takes the old one away." },
        { name: "note", type: "string", description: "Why it is better, in a short sentence. It stands above the buttons." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Takes the suggestion. Without one it leaves the editor, so nobody gets stuck." },
    { keys: "⌘Enter or Ctrl Enter", action: "Takes all changes. One undo brings all of them back." },
    { keys: "Up and Down", action: "Go through the changes, when there are several." },
    { keys: "⌘Right or Ctrl Right", action: "Takes the next word." },
    { keys: "Esc", action: "Refuses the suggestion." },
    { keys: "The letters of the suggestion", action: "Type them, and the rest stays." },
    { keys: "⌘Z or Ctrl Z", action: "Undoes what was taken." },
    { keys: "Enter", action: "Starts a new line as far in as the last one." },
  ],
  accessibility: [
    "The code is an ordinary text field, so screen readers, selection and undo work as people know them.",
    "A new suggestion is read out together with its keys.",
    "Of several changes, the current one has a dark line at the side, and its number and line are read out.",
    "New lines have a plus and old ones a minus, so color is not the only sign.",
    "Every key has a button below the code, for touch and for people who do not know the keys.",
  ],
  aiNotes: [
    "suggest runs often. Pass signal to fetch, use a fast model, and send only the code near the cursor when it is long.",
    "Give back only the new text, without the code that is already there and without ``` around it.",
    "A CodeEdit may not start before the cursor. Such edits are ignored, because the text would move while people type.",
    "Several edits all count in the code as it is now. Do not add up what the edits before them change. Edits that overlap are left out.",
    "While several changes are open, the cursor only goes to places before the first one. People take or refuse them first.",
    "Several small changes with a note each are easier to judge than one that replaces the whole file.",
    "from and to count characters in before + after, not lines.",
    "Do not write a taken suggestion into value yourself. The component does it, so undo keeps working.",
    "It installs a second file, code-suggestion-edit.ts, and uses the colors of code-block.",
  ],
  related: ["code-diff", "code-block", "ai-writer", "prompt-editor"],
};
