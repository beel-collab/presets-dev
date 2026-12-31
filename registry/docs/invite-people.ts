import type { ComponentDocs } from "./types";

export const invitePeople: ComponentDocs = {
  name: "invite-people",
  whenToUse: ["Inviting several people to a workspace that has a limited number of seats."],
  whenNotToUse: [
    "Managing the people who already joined. Use members.",
    "Sharing one document with a link.",
  ],
  examples: [
    {
      title: "Invite people",
      description: "Type a few emails or paste a list, then send. The seats fill while you type.",
      file: "examples/invite-people/basic.tsx",
    },
  ],
  parts: [
    {
      name: "InvitePeople",
      props: [
        { name: "here", type: "string[]", description: "The emails of everyone who joined." },
        { name: "waiting", type: "Invite[]", description: "The invites nobody has accepted yet, with email, role and sent." },
        { name: "seats", type: "number", description: "How many people the plan allows. Open invites count too." },
        { name: "onSend", type: "(emails: string[], role: InviteRole) => Promise<string[]>", description: "Sends the invites. Return the emails that could not be invited, or an empty array. Throw an error when nothing was sent." },
        { name: "onTakeBack", type: "(email: string) => Promise<unknown>", description: "Cancels one invite. Throw an error when it did not work. Without it, invites cannot be taken back." },
        { name: "seatsHref", type: "string", description: "Where people get more seats, for the Get more button. Without it, the button is not there." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter, comma or space", action: "Turns the text into an email tag. Enter in an empty box sends the invites." },
    { keys: "Backspace", action: "In an empty box: selects the last email. Press it again to remove it." },
    { keys: "Escape", action: "While it asks about taking back an invite: keeps the invite." },
  ],
  accessibility: [
    "Added emails, sent invites and a free seat are announced.",
    "What is wrong is read out, and it stays in the box to fix.",
    "After an invite is taken back, the focus moves to the title of the list.",
  ],
  aiNotes: [
    "onSend has to send the emails from your server. The invites move to the list only after it is done.",
    "Check the seats and the emails again on your server. Two admins can invite at the same time.",
    "When here or waiting change on your server, pass the new ones. The emails people are typing stay. Load both before you show the block.",
    "Emails that onSend returns stay in the box with an error. Everything else moves to the list.",
    "The roles are at the top of the file. Use the names your server knows.",
  ],
  related: ["members", "roles", "tag-input", "usage-meter", "share-panel", "seat-manager"],
};
