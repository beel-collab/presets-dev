import type { ComponentDocs } from "./types";

export const comments: ComponentDocs = {
  name: "comments",
  whenToUse: [
    "The talk of a team under a document, a task, an order or a design.",
    "When things have to be settled: a question gets answers, and then the thread is done.",
  ],
  whenNotToUse: [
    "Showing who did what, without answers. Use activity-feed.",
    "Comments on lines of code that go out together. Use code-review.",
    "Messages with a customer, by email or chat. Use the conversation screen.",
    "Only one press to say yes or thank you. Use reactions.",
    "A talk with an AI. Use ai-chat.",
  ],
  examples: [
    {
      title: "Comments",
      description: "Write something with @ in it, answer Sam, or mark the question of Owen as done. Delete a comment of Lena, then undo it.",
      file: "examples/comments/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Comments",
      props: [
        { name: "comments", type: "Comment[]", description: "All comments in one flat list, in any order. Leave it out while you load. Pass a new array when something changed on the server." },
        { name: "me", type: "{ id, name, src? }", description: "Who is looking. People can change and delete their own comments." },
        { name: "onSave", type: "(change: CommentChange) => Promise<unknown>", description: "Saves one change: add, edit, delete, restore, react or done. Throw when it did not work: then the comment says so and people can try again." },
        { name: "lists", type: "MentionLists", description: "Who can be named, as in mention-input: { \"@\": { label: \"People\", items } }. Use search instead of items to ask your server." },
        { name: "lastVisit", type: "string", description: "When this person was here last. What others wrote after that is marked as new, and never folded away." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when comments is missing." },
        { name: "onRetry", type: "() => void", description: "Pass it only when loading did not work. The block then says so, with a “Try again” button." },
        { name: "title", type: "string", default: '"Comments"', description: "The heading." },
        { name: "locale", type: "string", default: '"en-US"', description: "How days and times are written." },
        { name: "timeZone", type: "string", default: "that of the computer", description: "Such as “Europe/Berlin”." },
        { name: "now", type: "string", description: "A fixed time, for examples and tests. Without it, the clock counts." },
        { name: "className", type: "string", description: "Changes the look of the card." },
      ],
    },
    {
      name: "Comment",
      description: "One comment. Data, not a component.",
      props: [
        { name: "id, author, at", type: "string, { id, name, src? }, string", description: "at is an ISO string, such as 2026-03-12T10:12:00Z." },
        { name: "body", type: "{ text, mentions }", description: "The plain text and who is named in it." },
        { name: "answerTo", type: "string", description: "The id of the first comment of the thread. Leave it out for a first comment." },
        { name: "reactions", type: "Reaction[]", description: "As in reactions: { emoji, name, count, mine?, people? }." },
        { name: "isDone", type: "boolean", description: "The thread is done and folds to one line. Only on its first comment." },
        { name: "isEdited, isDeleted", type: "boolean", description: "A deleted comment stays as a line only while others have answered it." },
      ],
    },
  ],
  keyboard: [
    { keys: "Ctrl + Enter or ⌘ + Enter", action: "Sends what is in the box." },
    { keys: "Enter", action: "Makes a new line, or picks a name from the open list." },
    { keys: "@", action: "Opens the list of people." },
    { keys: "Esc", action: "Closes the list. Then it stops an answer or an edit, when nothing in it would be lost." },
    { keys: "Tab", action: "Goes through the links, reactions and buttons of each comment, then to the box." },
  ],
  accessibility: [
    "Each comment is an article with the name of the author and the date.",
    "After deleting, the focus is on Undo. After an answer or an edit, it is on that comment. After marking as done, it is on the line the thread folded to.",
    "What was sent, deleted or came in is read out, and a change that was not saved is read out at once.",
    "New comments have a label, not only a color.",
    "On phones the box stays above the keyboard, and buttons are 44 pixels high. After sending, the keyboard closes.",
    "Undo has no time limit. It stays until the page is left.",
  ],
  aiNotes: [
    "Pass comments, me, lists and onSave. Do not pass now in your app: it is only for examples with a fixed day.",
    "Return the promise from onSave and let it fail: throw when response.ok is false. Do not catch it, or people think it was saved. Do not show your own error.",
    "In a change of type add, comment has its final id. Save it with that id. When it comes back in comments with the same id, it is not shown twice.",
    "delete is followed by restore when people press Undo. So set isDeleted on your server and keep the row. Do not send the text of deleted comments to other people: an empty body is enough.",
    "Take the author from the signed-in person on your server, not from the change. Check there who may edit, delete and close.",
    "Send notifications from comment.body.mentions. Check that each id is real and may see this page.",
    "Text is shown as plain text. Never turn body.text into HTML, also not in emails.",
    "react says what one person added or took away. Count on your server, and do not save the whole list.",
    "The box sticks to the bottom of the page while people scroll. A parent with overflow hidden stops that. In a side panel, let the panel scroll and give the block min-h-full.",
    "A link to one comment is the address of the page plus #comment- and the id. It works when the comment is in the list you pass, so pass all of them.",
    "Drafts live in the page and are gone after a reload.",
    "Copy link shows a toast, so the Toaster of toast has to be in your layout.",
  ],
  related: ["mention-input", "activity-feed", "reactions", "code-review", "conversation"],
};
