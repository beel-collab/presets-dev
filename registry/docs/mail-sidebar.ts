import type { ComponentDocs } from "./types";

export const mailSidebar: ComponentDocs = {
  name: "mail-sidebar",
  whenToUse: ["The folders of a mail app, or of any app where things arrive, get read and get sorted: orders, requests, scanned letters."],
  whenNotToUse: [
    "The pages of an app that people only go to. Use the app sidebar or the sidebar.",
    "A team that answers customers together, with owners and times. Use the support inbox.",
    "Files in deep folders. Use the file browser or the tree view.",
  ],
  examples: [
    {
      title: "Mail sidebar",
      description: "Drag an unread message over a folder, and watch the numbers before you let go. Drop it on a label, too.",
      file: "examples/mail-sidebar/basic.tsx",
    },
  ],
  parts: [
    {
      name: "MailSidebar",
      description: "Accounts, folders and labels. It is as high as the box around it.",
      props: [
        { name: "accounts", type: "MailAccount[]", description: "Each with id, a short name, email and color. With one account, the switch does not show." },
        { name: "account", type: "string", description: "The id of the chosen account, or \"all\"." },
        { name: "onAccountChange", type: "(id: string) => void", description: "Called when people choose another account." },
        { name: "folders", type: "MailFolder[]", description: "Inbox, drafts and so on. counts says which number shows: unread, all or none. isFixed is for folders that take no messages." },
        { name: "ownFolders", type: "MailFolder[]", default: "[]", description: "The folders people made. A folder can have others inside." },
        { name: "labels", type: "MailLabel[]", default: "[]", description: "Each with id, title and color." },
        { name: "counts", type: "Record<string, number>", description: "The numbers, by “folder:ID”, “label:ID”, “account:ID” and “account:all”. countMail makes them from messages." },
        { name: "current", type: "MailPlace", description: "The open place, such as “folder:inbox” or “label:taxes”." },
        { name: "onCurrentChange", type: "(place: MailPlace) => void", description: "Called when people open a folder or a label." },
        { name: "held", type: "HeldMail", description: "The messages in the hand and the place they are over, from useMailDrag." },
        { name: "narrow", type: "boolean", default: "false", description: "Only the icons. The names come out while people carry messages." },
        { name: "onNarrowChange", type: "(narrow: boolean) => void", description: "Adds the button at the bottom. Save the choice here." },
        { name: "className", type: "string", description: "Changes the look of the outer box." },
      ],
    },
    { name: "useMailDrag", description: "Carries messages from your list to the sidebar. Give the pointerdown of a row to press, and show MailHand while something is held." },
    { name: "countMail, placeMail, useMail", description: "In mail-sidebar-state.ts: the numbers, a move, and messages with Undo. useMail(messages, onSave, onFail) reads the messages once, so use it when they are there." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes through the accounts, folders and labels." },
    { keys: "Enter or Space", action: "Opens the folder, or the folders inside of it." },
    { keys: "↓ ↑ in the messages", action: "Go to the next or previous message. Enter opens it." },
    { keys: "Escape while carrying", action: "Puts the messages back." },
  ],
  accessibility: [
    "Screen readers hear the number with its meaning, such as “Inbox, 5 unread”.",
    "Dragging has another way: the Move menu of a message has the same folders and labels, and works with the keys and on a phone.",
    "In the narrow form the names stay there for screen readers, and show up next to the icons on hover and focus.",
    "An unread message has a dot and bold words, not only a color. A label always has its name.",
    "When a message goes away with the pressed button, the focus goes to the next message.",
  ],
  aiNotes: [
    "MailSidebar only shows what you give it. The list next to it is only in the example: copy it from there, or use your own.",
    "counts must come from the same place as the list. For big mailboxes, let the server count, and change the numbers in the browser when people read or move something.",
    "The numbers can show the future: pass countMail(placeMail(messages, held.ids, held.over), ...) while held is there, as in the example.",
    "With all accounts together, folders with the same id share one row. Moving does not change the account. If your server cannot move between accounts, use one list of folders for each account.",
    "useMail calls onSave with the changed messages, with their new folder, labels and read state. Undo calls it again. Throw an error when it did not work: the messages go back, and onFail has to say so in words.",
    "Undo is in a toast, so add <Toaster /> from components/presets/toast once in the root layout.",
    "The account numbers are unread messages in the inbox. The numbers of labels leave out the bin.",
    "On small screens, hide the sidebar and put it in a drawer, as the example does. A finger does not drag, so the menu has to be there.",
    "The Move menu is MoveMenu in mail-sidebar-list.tsx. Keep it when you write your own list.",
  ],
  related: ["app-sidebar", "sidebar", "support-inbox", "file-browser", "drawer", "toast"],
};
