import type { ComponentDocs } from "./types";

export const codeBlock: ComponentDocs = {
  name: "code-block",
  whenToUse: ["Code people read or copy, in docs, a chat or a settings page.", "A few changed lines in one file."],
  whenNotToUse: ["Code people edit. Use an editor.", "JSON people look through. Use a JSON viewer.", "The command that installs a package. Use an install snippet."],
  examples: [
    { title: "Basic", file: "examples/code-block/basic.tsx" },
    { title: "Added and removed lines", description: "Copying leaves out the removed line.", file: "examples/code-block/changes.tsx" },
    { title: "Code that is still arriving", description: "Pass the longer text each time. Only new lines are drawn.", file: "examples/code-block/streaming.tsx" },
    { title: "Long code and long lines", file: "examples/code-block/long.tsx" },
  ],
  parts: [
    {
      name: "CodeBlock",
      props: [
        { name: "code", type: "string", description: "The code. It may grow while it is on the page." },
        { name: "lang", type: "string", description: "ts, tsx, js, json, css, html, bash, python or diff. Other languages show without colors." },
        { name: "title", type: "string", description: "The file name, above the code. Without it, only the copy button shows." },
        { name: "lines", type: "boolean", default: "false", description: "Shows line numbers." },
        { name: "highlight", type: "number[] | string", description: "Lines to point out, such as [3, 4] or \"3-5, 9\"." },
        { name: "added", type: "number[] | string", description: "Lines that are new. They get a plus." },
        { name: "removed", type: "number[] | string", description: "Lines that are gone. They get a minus, and the copy button leaves them out." },
        { name: "wrap", type: "boolean", default: "false", description: "Breaks long lines instead of scrolling sideways." },
        { name: "maxLines", type: "number", default: "24", description: "Folds longer code, with a button to show all of it. Use Infinity to never fold." },
        { name: "actions", type: "ReactNode", description: "More buttons, next to the copy button." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the copy button, the code, then the button that unfolds it." },
    { keys: "Left / Right arrow", action: "Scrolls long lines while the code has focus." },
  ],
  accessibility: [
    "Copying is announced. When the browser blocks it, the code is selected instead.",
    "Added, removed and marked lines use ins, del and mark, and differ by a sign or a bar, not only by color.",
    "Line numbers are not read out and are not copied with the code.",
  ],
  aiNotes: [
    "Pass plain text in code. Do not pass HTML or JSX, and do not add a highlighting package.",
    "It installs two files. code-block-highlight.ts has the languages. Add one there if you need it.",
    "In a chat, pass the whole text so far each time and keep the same key. A new key for each update draws everything again.",
    "Marked lines below the fold are hidden at first. Raise maxLines when they matter.",
    "added and removed count lines of the code you pass, which holds both the old and the new line. For the text of a patch, use lang=\"diff\" instead.",
  ],
  related: ["json-viewer", "kbd", "tabs", "install-snippet"],
};
