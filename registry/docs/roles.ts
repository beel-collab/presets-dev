import type { ComponentDocs } from "./types";

export const roles: ComponentDocs = {
  name: "roles",
  whenToUse: ["Settings where an admin decides what each role in a workspace can do."],
  whenNotToUse: [
    "Giving a role to a person. Use members.",
    "Settings of one person. Use switches or notification settings.",
  ],
  examples: [
    {
      title: "Roles",
      description: "Turn a few boxes on and off, then press Review and save to read the changes in words.",
      file: "examples/roles/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Roles",
      props: [
        { name: "roles", type: "WorkspaceRole[]", description: "The roles, with how many people have them and the ids of what they may do. A locked role can always do everything." },
        { name: "permissions", type: "{ title: string; list: Permission[] }[]", description: "The rows, in groups. A permission can need another one." },
        { name: "onSave", type: "(roles: WorkspaceRole[]) => Promise<unknown>", description: "Gets all roles with the changes in them. Throw an error when it did not work." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to one box in the table, then to the changes." },
    { keys: "Arrow keys", action: "Move from box to box in the table." },
    { keys: "Space", action: "Turns a permission on or off." },
  ],
  accessibility: [
    "Each box says its role, its permission, and whether it was changed.",
    "Changed boxes have a plus or minus sign, so they do not depend on color.",
    "The number of changes is announced. After undoing one, the focus moves to that number.",
  ],
  aiNotes: [
    "onSave has to save the roles on your server. The page says Saved only after it is done.",
    "This page only shows and saves the rules. Check every permission on your server too.",
    "Start each permission name with a verb, such as Delete projects. The review turns it into: Can now delete projects.",
    "needs also changes the other permission: turning on Deploy turns on See projects, and turning off See projects turns off Deploy and Delete projects.",
    "When roles change on your server, pass the new ones. They replace what people are changing. Load the roles before you show the block.",
    "It does not warn people who leave with changes that are not saved. Add that with your router.",
    "Up to about five roles fit side by side. More scroll sideways, and phones then get a select instead of tabs.",
  ],
  related: ["members", "invite-people", "table", "checkbox"],
};
