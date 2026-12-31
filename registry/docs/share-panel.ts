import type { ComponentDocs } from "./types";

export const sharePanel: ComponentDocs = {
  name: "share-panel",
  whenToUse: ["Giving other people access to one thing, such as a document, a board or a folder.", "Showing who has access already, and what they can do."],
  whenNotToUse: [
    "The people of a whole workspace. Use the members block.",
    "Inviting a whole team at once, with seats to pay for. Use the invite people block.",
    "Only a link to copy. Use a copy button.",
    "Sending the link of a public page. Use a share sheet.",
  ],
  examples: [
    { title: "Basic", description: "Add an address, change a role, or remove someone and undo it.", file: "examples/share-panel/basic.tsx" },
    { title: "In a popover", description: "Removing fails here, so the person comes back.", file: "examples/share-panel/popover.tsx" },
  ],
  parts: [
    {
      name: "SharePanel",
      description: "Only the content. Put it in a popover, a dialog or on a page, with a title above it.",
      props: [
        { name: "link", type: "string", description: "The address that Copy link copies." },
        { name: "people", type: "{ email, name?, src?, role, owner?, you? }[]", description: "Who has access at the start. Someone without a name shows as invited." },
        { name: "linkRole", type: "string | null", default: "null", description: "What anyone with the link can do at the start. null means only the people in the list." },
        { name: "roles", type: "{ id, name }[]", description: "From the most to the least people can do. Starts as Can edit, Can comment and Can view." },
        {
          name: "onChange",
          type: "(change: ShareChange) => unknown",
          description: "Saves one change: invite, role, remove, restore or link. It shows at once, and goes back when the promise fails. An invitation shows when the promise is done.",
        },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or a comma", action: "Turns the typed address into a tag. Enter in the empty field sends the invitation." },
    { keys: "Tab", action: "Moves through the role, the button and the people." },
    { keys: "Arrow keys", action: "Move in an open menu." },
  ],
  accessibility: [
    "Each role button says the person and the role.",
    "After removing someone the focus goes to Undo in the same place, and after Undo to their role.",
    "Changes are announced when they are saved. Problems are announced at once.",
  ],
  aiNotes: [
    "It keeps the list itself. people and linkRole are only the start, so give it a key when it shows another document.",
    "Return the promise from onChange, or failures are never shown.",
    "The rights are only shown here. Check them on the server for every request.",
    "Order roles from most to least. New people start with the first one, and a link opened to everyone starts with the last one.",
    "A removed person stays in the list with Undo until the panel closes.",
    "To hide it from people who may not share, do not render it. It has no read-only state.",
  ],
  related: ["popover", "dialog", "tag-input", "copy-button", "invite-people", "members", "share-sheet"],
};
