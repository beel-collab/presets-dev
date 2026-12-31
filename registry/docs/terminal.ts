import type { ComponentDocs } from "./types";

export const terminal: ComponentDocs = {
  name: "terminal",
  whenToUse: ["To show how a command line tool works, on a landing page or at the start of the docs.", "Commands to copy, together with what people should see."],
  whenNotToUse: ["Code in a file. Use code-block.", "A real terminal that runs commands.", "The live log of a job. Use agent-steps or a list that grows."],
  examples: [
    { title: "Two commands", description: "Plays once when it is in view. Pause it, skip it or play it again.", file: "examples/terminal/basic.tsx" },
    { title: "All there from the start", description: "For docs, where people come to read and copy.", file: "examples/terminal/failed.tsx" },
    { title: "Long output", description: "The box scrolls along until people scroll themselves.", file: "examples/terminal/long.tsx" },
  ],
  parts: [
    {
      name: "Terminal",
      props: [
        { name: "commands", type: "{ command: string; output?: ReactNode[]; wait?: number }[]", description: "Each command with its lines of output. wait is how long it works before the output comes, 500 milliseconds unless you say so." },
        { name: "title", type: "string", default: '"Terminal"', description: "The folder or a short name, above the commands." },
        { name: "prompt", type: "string", default: '"$"', description: "The sign in front of each command. It is not copied." },
        { name: "autoPlay", type: "boolean", default: "true", description: "Plays once when people see it. With false everything is there from the start, and people can still play it." },
      ],
    },
    {
      name: "TerminalLine",
      description: "One line of output with a check, a cross or an exclamation mark in front.",
      props: [{ name: "tone", type: '"success" | "error" | "warning"', description: "How the line ended." }],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to skip, pause, copy and the text." },
    { keys: "Enter / Space", action: "Presses the button that has focus." },
    { keys: "Up / Down arrow", action: "Scrolls long output while it has focus." },
  ],
  accessibility: [
    "Screen readers get all commands and all output from the start. The typing is only for the eyes.",
    "It can be paused and skipped, and it waits while it is out of view.",
    "With reduced motion everything is there at once and the play buttons are gone.",
    "Tones have a sign and a hidden word, not only a color.",
  ],
  aiNotes: [
    "Do not write the $ into command. The prompt draws it, and it would be copied with the command.",
    "output is an array with one entry for each line, not one long string.",
    "Elements in output need a key, like in every array.",
    "In docs, set autoPlay to false. People who come to copy a command do not want to wait.",
    "Copy takes the commands only, never the output. Keep secrets and real keys out of both.",
    "It shows text you wrote. It does not run anything.",
  ],
  related: ["code-block", "code-steps", "copy-button", "text-reveal"],
};
