import type { ComponentDocs } from "./types";

export const resizablePanels: ComponentDocs = {
  name: "resizable-panels",
  whenToUse: ["Two or more parts people look at together, such as a list and its details.", "A sidebar people want wider, narrower or gone."],
  whenNotToUse: [
    "Parts with one right size. Use a plain layout.",
    "Small phones. Show one part at a time.",
    "A panel that covers the page. Use a drawer.",
  ],
  examples: [
    { title: "An app with a sidebar", description: "Drag the first line far to the left to fold the folders away. With little room, it shows the list or the message.", file: "examples/resizable-panels/app.tsx" },
    { title: "Remember the size", description: "The output keeps its height after a reload.", file: "examples/resizable-panels/remember.tsx" },
  ],
  parts: [
    {
      name: "ResizablePanels",
      description: "Holds the panels. It fills its parent.",
      props: [{ name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Next to each other, or on top of each other." }],
    },
    {
      name: "ResizablePanel",
      description: "One part. With a defaultSize it brings its own line to drag. The one without it fills the rest.",
      props: [
        { name: "defaultSize", type: 'number | "50%"', description: "The size at first and after a double click on the line. Pixels stay the same when the window changes, percent grows with it." },
        { name: "minSize", type: 'number | "20%"', description: "The smallest size. By default half the default size, or 15%." },
        { name: "maxSize", type: 'number | "80%"', description: "The largest size. By default twice the default size, or 80%." },
        { name: "label", type: "string", default: '"panel"', description: "Names the line for screen readers: “Resize” and this." },
        { name: "edge", type: '"start" | "end"', default: '"end"', description: "The side with the line. Use start for a panel at the right or the bottom." },
        { name: "collapsible", type: "boolean", default: "false", description: "Folds the panel away when people drag past half of its smallest size." },
        { name: "collapsed", type: "boolean", description: "Whether it is folded, when you control it. Use defaultCollapsed when you do not." },
        { name: "onCollapsedChange", type: "(collapsed: boolean) => void", description: "Called when people fold it or bring it back." },
        { name: "savedSize", type: 'number | "50%"', description: "The size from last time. A double click still goes back to defaultSize." },
        { name: "onSizeChange", type: "(size: number | string) => void", description: "Called when people let go of the line, in the unit of defaultSize." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move the line that has focus. With Shift, in bigger steps." },
    { keys: "Home and End", action: "Go to the smallest and the largest size." },
    { keys: "Enter", action: "Folds the panel or brings it back, if it can fold." },
  ],
  accessibility: [
    "Each line is a separator with a name, a value and its limits.",
    "What is inside a folded panel cannot be reached with Tab.",
    "The area to grab is wider than the line, and wider still on touch screens.",
  ],
  aiNotes: [
    "Give the parent a height, or everything is flat.",
    "Panels do not scroll. Put a ScrollArea with className=\"h-full\" inside one whose content can get longer than it.",
    "Leave defaultSize out for exactly one panel, usually the main one.",
    "Give every panel with a line a label, such as label=\"folders\".",
    "For a panel on the right or at the bottom, set edge=\"start\", or its line is on the outside.",
    "Put the button that folds a panel outside of that panel, or it disappears with it.",
    "Sizes are forgotten on reload. Save onSizeChange and pass it back as savedSize, as in the second example.",
    "On phones, show one panel at a time yourself, as in the first example. It does not do that for you.",
  ],
  related: ["sidebar", "drawer", "scroll-area"],
};
