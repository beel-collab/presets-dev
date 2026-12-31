import type { ComponentDocs } from "./types";

export const drawingPad: ComponentDocs = {
  name: "drawing-pad",
  whenToUse: ["A small sketch that says more than words: a place, a plan, an idea, an answer in a lesson.", "Drawing with a finger, a pen or a mouse."],
  whenNotToUse: [
    "Signing something. Use a signature pad.",
    "Diagrams that people build and change. Use a flow diagram or a real drawing app.",
    "A photo or a file. Use a file upload.",
  ],
  examples: [
    { title: "A sketch", description: "Draw on it, choose a color, undo.", file: "examples/drawing-pad/basic.tsx" },
    { title: "Neat shapes", description: "A rough line, circle or box turns into a neat one. The first undo brings your own line back.", file: "examples/drawing-pad/neat.tsx" },
    { title: "Save it as a picture", file: "examples/drawing-pad/download.tsx" },
  ],
  parts: [
    {
      name: "DrawingPad",
      props: [
        { name: "value", type: "DrawingLine[]", description: "The lines, when you keep them yourself. Each one is { color, path, drawn? }." },
        { name: "defaultValue", type: "DrawingLine[]", default: "[]", description: "The lines at first, when it keeps them by itself." },
        { name: "onValueChange", type: "(lines: DrawingLine[]) => void", description: "Runs after each line, and after undo and clear." },
        { name: "defaultNeat", type: "boolean", default: "false", description: "Starts with neat shapes switched on." },
        { name: "placeholder", type: "string", default: '"Draw here"', description: "Shows while the pad is empty." },
      ],
    },
    { name: "drawingToSvg", description: "A function: drawingToSvg(lines) returns SVG text in the colors of the page right now. Call it in the browser." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the colors, the switch, undo and clear." },
    { keys: "Arrow keys", action: "Choose another color." },
    { keys: "Ctrl + Z", action: "Takes away the last line, while the focus is in the pad." },
  ],
  accessibility: [
    "Drawing needs a pointer. Always offer a text field too, for people who cannot draw.",
    "The colors are radio buttons with names, and the chosen one has a ring.",
    "Undo and clear are announced, and the drawing says how many lines it has.",
  ],
  aiNotes: [
    "Save the lines as JSON. The pad is always 800 by 500 inside, so a drawing looks the same on every screen.",
    "Colors are saved by name, such as blue, and follow the theme. Use drawingToSvg when you need a picture with fixed colors.",
    "Check lines from other people on your server: color must be one of the five names, and path may only hold numbers, spaces, dots, minus signs and the letters M L Q H V A Z in both cases.",
    "Neat shapes knows straight lines, circles, ovals and upright boxes. All else stays as people drew it.",
    "On phones the pad does not scroll the page, so leave some room next to it.",
  ],
  related: ["signature-pad", "color-picker", "file-upload", "flow-diagram"],
};
