import type { ComponentDocs } from "./types";

export const shortcutRecorder: ComponentDocs = {
  name: "shortcut-recorder",
  whenToUse: [
    "A settings page where people choose the keys for a command.",
    "Apps that people use all day, such as a mail, an editor or a till.",
  ],
  whenNotToUse: [
    "Only showing the keys of a command. Use kbd.",
    "Apps that people mostly use on phones. There are no keys to press.",
  ],
  examples: [
    { title: "All commands of an app", description: "Press the keys to try them. Give two commands the same keys to see what happens.", file: "examples/shortcut-recorder/basic.tsx" },
    { title: "One command", description: "With a way back to the usual keys.", file: "examples/shortcut-recorder/single.tsx" },
  ],
  parts: [
    {
      name: "ShortcutRecorder",
      description: "The box that shows the keys and listens for new ones.",
      props: [
        { name: "label", type: "string", description: 'The command, such as "Open search". Only screen readers say it, so show the name next to the box too.' },
        { name: "value, defaultValue", type: "string | null", description: 'The keys, such as "mod+shift+k". "mod" is Command on a Mac and Ctrl elsewhere.' },
        { name: "onValueChange", type: "(keys: string | null) => void", description: "Called with the new keys, or with null when people take them away." },
        { name: "taken", type: "Record<string, string>", description: 'The keys of your other commands and their names, such as { "mod+k": "Search" }.' },
        { name: "onReplace", type: "(keys: string, takenFrom: string) => void", description: "Lets people take keys from another command. Without it, taken keys are refused." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks changes." },
      ],
    },
    {
      name: "isShortcut",
      description: "From shortcut-recorder-keys. isShortcut(event, keys) says whether a key press is that shortcut. Use it in the keydown listener of your app.",
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Starts listening." },
    { keys: "Any shortcut", action: "Becomes the new keys, when they are free." },
    { keys: "Backspace", action: "While it listens, takes the keys away." },
    { keys: "Esc", action: "Stops and keeps the old keys. A dialog around it stays open." },
    { keys: "Tab", action: "Moves on, as everywhere. Nobody gets stuck." },
  ],
  accessibility: [
    "Screen readers say the command and the names of the keys, such as Command Shift K.",
    "When keys can't be used, the reason is said in words and stays until the next key.",
    "The shortcuts of your app do not run while people choose keys.",
  ],
  aiNotes: [
    "It only saves which keys people want. Your app still has to listen for them: use isShortcut(event, keys) in a keydown listener.",
    'Save the value as it is. "mod+k" shows as Command K on a Mac and Ctrl K on Windows, so do not turn it into symbols.',
    "Leave the command itself out of taken, or its own keys count as used.",
    "In onReplace, do both steps: give the keys to this command, and set the other one to null.",
    "Letters alone are refused, because they would run while people type. Keys such as F2 are fine alone.",
    "Some keys never reach a page, such as Ctrl T for a new tab. The usual ones are on a list, but not those that other programs on a computer use.",
  ],
  related: ["kbd", "command-menu", "field"],
};
