import type { ComponentDocs } from "./types";

export const members: ComponentDocs = {
  name: "members",
  whenToUse: ["The people page in the settings of a workspace, team or shared project."],
  whenNotToUse: [
    "Inviting many people at once. Use invite people.",
    "Choosing what a role may do. Use roles.",
    "Only showing who is in a project. Use an avatar group.",
  ],
  examples: [
    {
      title: "Members",
      description: "Remove someone from the menu at the end of a row, then bring them back.",
      file: "examples/members/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Members",
      props: [
        { name: "people", type: "Member[]", description: "Leave it out while you load. Everyone in the workspace. A member without a name has not accepted the invite yet. Give an AI agent its logo and what it does in agent, and it stands in a group of its own." },
        { name: "onChange", type: "(change: MemberChange) => Promise<unknown>", description: "Saves one change: invite, role, send-again, remove or restore. Throw an error when it did not work." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when people is missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the search, the invite button, and the role and menu of each person." },
    { keys: "Escape", action: "In the search: clears it. In a menu or the dialog: closes it." },
    { keys: "Enter on Undo", action: "Brings the person back. After removing someone, the focus is already there." },
  ],
  accessibility: [
    "After someone is removed, the focus moves to Undo. After Undo, it moves to the menu of that person. When the time is over, it moves to the title of the list.",
    "The time for undo stops while the pointer or the keyboard focus is on it.",
    "The number of people is read out when it changes, and so is a change that did not save.",
  ],
  aiNotes: [
    "onChange has to save each change on your server. Changes show at once. When it throws, the change goes back and the row says so. So throw on errors, do not return them.",
    "Someone is removed on your server right away, not when undo is over. The restore change has to add the person back with the same role.",
    "The last owner cannot be removed or get a lower role here. Check the same rule on your server.",
    "When an invite fails, the person can press Resend. That sends the invite change once more, so the same email can come twice.",
    "The four roles are in members-row.tsx. If you change them, keep a role that means owner, and change the check for it in members.tsx.",
    "When people change on your server, pass the new list. It replaces the one here, and Undo stays for people who were just removed.",
    "An invite gets the id invite- and the email until you pass the new list. Find it by the email when it is changed before that.",
  ],
  related: ["invite-people", "roles", "avatar-group", "table", "seat-manager"],
};
