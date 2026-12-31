import type { ComponentDocs } from "./types";

export const workspaceSwitcher: ComponentDocs = {
  name: "workspace-switcher",
  whenToUse: [
    "Apps where one person belongs to several companies or teams.",
    "At the top of a sidebar or a top bar, where people see at a glance where they are.",
  ],
  whenNotToUse: [
    "The account of the person. Use a user menu.",
    "Filtering a list by company. Use a select or a filter bar.",
    "A whole sidebar with a workspace menu. Use the app sidebar block.",
  ],
  examples: [
    { title: "In a sidebar", description: "The list starts open here. The page changes with the workspace, and you can add one.", file: "examples/workspace-switcher/basic.tsx" },
    { title: "Many, with search", description: "Birch Analytics does not open, so you can see what happens then.", file: "examples/workspace-switcher/many.tsx" },
  ],
  parts: [
    {
      name: "WorkspaceSwitcher",
      description: "The button with the open workspace, and the list. With one workspace and no onAdd, it only shows the name.",
      props: [
        { name: "workspaces", type: "WorkspaceOption[]", description: "id and name, and if you like logo, color, detail, role and unread." },
        { name: "value, defaultValue", type: "string", description: "The id of the open one." },
        { name: "onValueChange", type: "(id: string) => unknown", description: "Opens another one. Return a promise, and throw when it did not work." },
        { name: "onAdd", type: "() => void", description: "Starts adding one, for example in a dialog. Without it, the row is not there." },
        { name: "addLabel", type: "string", default: '"Add a workspace"', description: "The words for adding one." },
        { name: "noun", type: "string", default: '"workspace"', description: 'What you call them, such as "team" or "company".' },
        { name: "searchFrom", type: "number", default: "8", description: "A search field shows from this many on." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Is open when the page loads. It does not take the focus, and it closes when people scroll it to the top of the page." },
        { name: "side, align", type: "string", default: '"bottom", "start"', description: "Where the list opens." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the list." },
    { keys: "Letters", action: "Search, when there are many." },
    { keys: "Arrow up and down, then Enter", action: "Move in the list and open one." },
    { keys: "Tab", action: "Goes to the row that adds one." },
    { keys: "Esc", action: "Closes the list and goes back to the button." },
  ],
  accessibility: [
    "The button says which workspace is open.",
    "The open one has a check, not only a color, and screen readers hear that it is selected.",
    "The list stays open while another one loads. When that fails, it says so, and where people still are.",
  ],
  aiNotes: [
    "Return the promise from onValueChange, such as the one that loads the new data. The list shows that it works and closes when it is done.",
    "With value, set the new id yourself when it worked. The component does not do it for you.",
    "Go to the start page of the new workspace. The page that is open may not exist there.",
    "The role is only a text. Check on the server what the person may do.",
    "Give all of them a square logo, or a color for those without one. Keep the color of a workspace the same everywhere.",
    "unread is how many new things wait there. The button shows a dot when another workspace has some.",
    "Use defaultOpen only to show the list, for example on a page about it. In an app people open it.",
    'Set noun to the word your app uses everywhere, such as "team". For another language, also set addLabel.',
  ],
  related: ["user-menu", "app-sidebar", "combobox", "select"],
};
