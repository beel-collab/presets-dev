import type { ComponentDocs } from "./types";

export const kbd: ComponentDocs = {
  name: "kbd",
  whenToUse: ["Showing the shortcut of an action, next to it.", "A list of shortcuts, or teaching one."],
  whenNotToUse: ["Code or commands to type. Use a code block.", "A label such as New. Use a badge."],
  examples: [
    { title: "Basic", description: "These listen to the keyboard. Press one to try it.", file: "examples/kbd/basic.tsx" },
    { title: "In buttons", description: "Keys take the color of the text around them.", file: "examples/kbd/in-buttons.tsx" },
    { title: "Large", file: "examples/kbd/large.tsx" },
  ],
  parts: [
    {
      name: "Kbd",
      props: [
        { name: "keys", type: "string", description: "Keys joined with +, such as \"mod+k\". A space means one after the other, such as \"g i\"." },
        { name: "size", type: '"default" | "lg"', default: '"default"', description: "lg is for teaching a shortcut." },
        { name: "live", type: "boolean", default: "false", description: "Presses the drawn key while the real one is held down." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers say the words, such as Command K, not the symbols.",
    "The keys are only drawn. People cannot focus or press them.",
  ],
  aiNotes: [
    "It only shows keys. It does not run anything: add your own keydown listener for the action.",
    "Write mod, not cmd or ctrl. It shows ⌘ on a Mac and Ctrl elsewhere.",
    "Names it knows: mod, ctrl, alt, shift, meta, enter, esc, backspace, tab, space, plus, up, down, left, right. Letters, digits and F1 to F12 work as they are.",
    "The server cannot know the computer, so the mod key is empty until the page is ready. This is on purpose and avoids a hydration error.",
    "Next to a menu item, pass className=\"text-muted-foreground\" to make it quieter.",
  ],
  related: ["dropdown-menu", "tooltip", "code-block"],
};
