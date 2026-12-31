import type { ComponentDocs } from "./types";

export const toolbar: ComponentDocs = {
  name: "toolbar",
  whenToUse: [
    "The tools of an editor, a board or a picture, next to what they change.",
    "Five or more actions that people use all the time, on wide and narrow screens.",
  ],
  whenNotToUse: [
    "Two or three buttons. Use a button group.",
    "One choice out of a few. Use a segmented control or a toggle group.",
    "Text with its own tools. The text editor already has them.",
  ],
  examples: [
    { title: "Over a board", description: "Choose a note and change it. Every tool works.", file: "examples/toolbar/basic.tsx" },
    { title: "With little room", description: "Tools that do not fit go into the menu. Comment stays.", file: "examples/toolbar/narrow.tsx" },
    { title: "Upright", description: "Choose a tool and press on the picture.", file: "examples/toolbar/upright.tsx" },
  ],
  parts: [
    {
      name: "Toolbar",
      description: "Takes the room of its parent, and shows as many tools as fit.",
      props: [
        { name: "aria-label", type: "string", description: 'Required. Names the bar, such as "Drawing tools".' },
        { name: "groups", type: "ToolGroup[]", description: "Required. Each has a label for screen readers and its tools. A line stands between two groups." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "An upright bar needs a parent with a height." },
        { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Where the bar stands in the room it has." },
        { name: "moreLabel", type: "string", default: '"More tools"', description: "The name of the button for the tools that do not fit." },
      ],
    },
    {
      name: "Tool",
      description: "One entry in tools.",
      props: [
        { name: "id, label", type: "string", description: "Required. The label is in the tip, in the menu, and next to the icon with showLabel." },
        { name: "icon", type: "ReactNode", description: "A small svg. Without one, the label is shown." },
        { name: "onSelect", type: "() => void", description: "Called on a press, in the bar and in the menu." },
        { name: "active", type: "boolean", description: "Makes it a tool that is on or off." },
        { name: "options", type: "ToolOption[]", description: "Makes it a button with a menu. Each option has label, onSelect, and optionally icon and active." },
        { name: "value", type: "string", description: 'What is chosen now, such as "100%". The bar shows it in place of the label.' },
        { name: "keys", type: "string", description: 'The keys that do the same, such as "mod+z". They are only shown.' },
        { name: "keep", type: "boolean", description: "Stays in the bar longer than the others when there is little room." },
        { name: "showLabel, disabled", type: "boolean", description: "Shows the label next to the icon. Turns the tool off for now." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes into the bar once, to the tool people used last, and out again." },
    { keys: "Left / Right", action: "Goes from tool to tool. Up and Down in an upright bar." },
    { keys: "Home / End", action: "Goes to the first or last tool." },
    { keys: "Enter or Space", action: "Uses the tool, or opens its menu." },
  ],
  accessibility: [
    "It is a toolbar with a name, and every group has one too.",
    "Each icon has a name, also shown in a tip with its keys.",
    "When a tool that is on hides in the menu, the menu button says so and gets the background of a tool that is on.",
  ],
  aiNotes: [
    "Pass the tools as data in groups. Children are not supported, because the menu needs the same tools.",
    "The bar takes the whole width of its parent to know its room. In a row with other things, wrap it in a div with min-w-0 flex-1.",
    "keys only shows the shortcut. Listen for it yourself.",
    "Give active a real true or false, not undefined, or the tool is not read as one that is on or off.",
    "Over a canvas, put it in a div with absolute inset-x-4 bottom-4. Do not make the bar itself absolute.",
    "For something with a current value, such as a zoom, keep the label Zoom and pass value. Do not put the value into the label.",
  ],
  related: ["button-group", "toggle-group", "text-editor", "dropdown-menu"],
};
