import type { ComponentDocs } from "./types";

export const dropdownMenu: ComponentDocs = {
  name: "dropdown-menu",
  whenToUse: [
    "Several actions for one thing, such as Rename, Duplicate and Delete for a project.",
    "Actions in a table row, where a button for each one would take too much space.",
  ],
  whenNotToUse: [
    "Choosing a value in a form. Use a select.",
    "One or two actions. Show them as buttons.",
    "The main pages of a site. Show the links.",
  ],
  examples: [
    { title: "Basic", file: "examples/dropdown-menu/basic.tsx" },
    { title: "Turn things on and off", description: "The menu stays open, so people can change several.", file: "examples/dropdown-menu/checkboxes.tsx" },
    { title: "Links", description: "Items that go to another page are real links.", file: "examples/dropdown-menu/account.tsx" },
  ],
  parts: [
    {
      name: "DropdownMenu",
      description: "Holds everything and knows if the menu is open.",
      props: [
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "onOpenChange", type: "(open) => void", description: "Called when it opens or closes." },
        { name: "...props", type: "Base UI Menu.Root props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "DropdownMenuTrigger",
      description: "The button that opens the menu.",
      props: [{ name: "render", type: "ReactElement", description: "The Button to use, such as <Button variant=\"secondary\" />." }],
    },
    {
      name: "DropdownMenuContent",
      description: "The menu itself.",
      props: [
        { name: "align", type: "\"start\" | \"center\" | \"end\"", default: "\"start\"", description: "Which edge of the button it lines up with." },
        { name: "side", type: "\"top\" | \"right\" | \"bottom\" | \"left\"", default: "\"bottom\"", description: "Where it opens. It moves if there is no room." },
      ],
    },
    {
      name: "DropdownMenuItem",
      description: "One action.",
      props: [
        { name: "onClick", type: "(event) => void", description: "Does the action. The menu then closes." },
        { name: "variant", type: "\"default\" | \"destructive\"", default: "\"default\"", description: "Use destructive for deleting." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the action." },
      ],
    },
    {
      name: "DropdownMenuLink",
      description: "An item that goes to another page.",
      props: [
        { name: "href", type: "string", description: "The address." },
        { name: "render", type: "ReactElement", description: "The link of your framework, such as a Next.js Link." },
      ],
    },
    {
      name: "DropdownMenuCheckbox",
      description: "An item that turns something on or off.",
      props: [
        { name: "checked", type: "boolean", description: "Whether it is on, when you control it." },
        { name: "defaultChecked", type: "boolean", default: "false", description: "Whether it starts on." },
        { name: "onCheckedChange", type: "(checked) => void", description: "Called when it changes." },
      ],
    },
    { name: "DropdownMenuGroup", description: "A set of related items." },
    { name: "DropdownMenuLabel", description: "The name of the group. Goes inside DropdownMenuGroup." },
    { name: "DropdownMenuSeparator", description: "A line between groups of items." },
  ],
  keyboard: [
    { keys: "Enter, Space or Down arrow", action: "Opens the menu." },
    { keys: "Up / Down arrow", action: "Moves between items." },
    { keys: "A letter", action: "Jumps to an item that starts with it." },
    { keys: "Enter", action: "Does the action." },
    { keys: "Esc", action: "Closes the menu and goes back to the button." },
  ],
  accessibility: [
    "Screen readers hear that the button opens a menu, and how many items it has.",
    "An icon-only button needs an aria-label that says what the actions are for.",
  ],
  aiNotes: [
    "Pass the Button with render: <DropdownMenuTrigger render={<Button variant=\"secondary\" />}>Actions</DropdownMenuTrigger>. Do not put a Button inside the trigger.",
    "Use onClick on items, not onSelect.",
    "In a table, name the row in the aria-label, such as \"Actions for Maya Lind\".",
    "Put destructive items last, after a DropdownMenuSeparator. Confirm in a dialog if the action can't be undone.",
    "DropdownMenuLabel only works inside DropdownMenuGroup.",
  ],
  related: ["select", "button", "dialog", "navigation-menu"],
};
