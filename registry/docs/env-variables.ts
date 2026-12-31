import type { ComponentDocs } from "./types";

export const envVariables: ComponentDocs = {
  name: "env-variables",
  whenToUse: ["The settings that an app reads when it starts, with other values for testing and for customers."],
  whenNotToUse: [
    "Keys that people use to call your product. Use API keys.",
    "Settings with their own control, such as a switch. Build a form with field.",
  ],
  examples: [
    {
      title: "Environment variables",
      description: "Copy a .env file and paste it anywhere on the page. Then review the changes and save them together.",
      file: "examples/env-variables/basic.tsx",
    },
  ],
  parts: [
    {
      name: "EnvVariables",
      props: [
        { name: "variables", type: "Variable[]", description: "Leave it out while you load. Each has a name, and a value for each environment id. Leave out an id when it is not set there." },
        { name: "environments", type: "Environment[]", description: "Two to four, such as Test and Live. Leave it out while you load. Mark the one that customers use with live, and the review says when it changes." },
        { name: "onSave", type: "(changes: VariableChange[]) => Promise<unknown>", description: "Saves all changes at once. before is null for a new variable, after is null for a removed one. Throw an error when it did not work, and people keep their changes." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when variables or environments are missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Ctrl or Command + V", action: "With a .env file copied, opens it for review from anywhere on the page. In a field it pastes as usual." },
    { keys: "Enter or Space", action: "Opens a variable, to change its values." },
    { keys: "Escape", action: "Closes the form or the dialog. Changes in the list stay." },
  ],
  accessibility: [
    "The columns are hidden from screen readers. Each row says where its variable is not set.",
    "After a variable is removed, the focus moves to Keep it. After saving or discarding, it moves to the title.",
    "What was found in a pasted file, and a save that failed, are read out.",
  ],
  aiNotes: [
    "In onSave, save all changes or none. When it throws, the dialog says that nothing was saved.",
    "The values are only hidden on the screen. They are in the browser, so send them only to people who may read them.",
    "readEnvFile in env-variables-file.ts splits at the first =, keeps quoted values with several lines, and starts a comment only at a # with a space in front. Some readers cut at every #, so put values with a # in quotes.",
    "A field that people empty means not set. A pasted line such as NAME= gives an empty value, and the list says Empty.",
    "New variables from outside keep the changes that people have not saved yet.",
    "Changes are lost when people leave the page before saving. Add a warning in your router if you want one.",
    "Values hide with -webkit-text-security, not with password fields, so password managers do not offer to save them.",
  ],
  related: ["api-keys", "code-block", "field"],
};
