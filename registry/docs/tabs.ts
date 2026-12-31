import type { ComponentDocs } from "./types";

export const tabs: ComponentDocs = {
  name: "tabs",
  whenToUse: [
    "Two to six views of the same thing, such as Overview, Activity and Files.",
  ],
  whenNotToUse: [
    "Moving between pages. Use links.",
    "Steps that must be done in order.",
    "Content people need to compare side by side.",
  ],
  examples: [
    { title: "Basic", file: "examples/tabs/basic.tsx" },
    { title: "Disabled tab", file: "examples/tabs/disabled.tsx" },
  ],
  parts: [
    {
      name: "Tabs",
      description: "Holds the tabs and their content.",
      props: [
        { name: "defaultValue", type: "string", description: "The tab that is open first." },
        { name: "value", type: "string", description: "The open tab, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called when the tab changes." },
        { name: "...props", type: "Base UI Tabs.Root props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "TabsList",
      description: "The row of tabs. It scrolls sideways when there is no room.",
      props: [{ name: "line", type: "boolean", default: "true", description: "The line that glides under the open tab. Turn it off for tabs with a look of their own." }],
    },
    {
      name: "TabsTrigger",
      description: "One tab.",
      props: [
        { name: "value", type: "string", description: "Matches the TabsContent it opens." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the tab." },
      ],
    },
    {
      name: "TabsContent",
      description: "What a tab shows.",
      props: [
        { name: "value", type: "string", description: "Matches its TabsTrigger." },
        { name: "keepMounted", type: "boolean", default: "false", description: "Keeps hidden content on the page, so what people typed is not lost." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves focus to the open tab, then to its content." },
    { keys: "Left / Right arrow", action: "Moves between tabs." },
    { keys: "Home / End", action: "Moves to the first or last tab." },
    { keys: "Enter or Space", action: "Opens the focused tab." },
  ],
  accessibility: [
    "Each tab is linked to its content for screen readers.",
    "Only one tab is in the Tab key order.",
  ],
  aiNotes: [
    "Every TabsTrigger value needs one TabsContent with the same value.",
    "Always set defaultValue or value.",
    "If a tab holds a form, set keepMounted on its TabsContent.",
  ],
  related: ["switch", "card"],
};
