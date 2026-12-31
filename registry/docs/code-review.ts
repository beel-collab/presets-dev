import type { ComponentDocs } from "./types";

export const codeReview: ComponentDocs = {
  name: "code-review",
  whenToUse: ["One person reads the change of another person before it goes in, and answers line by line."],
  whenNotToUse: [
    "Showing what changed in one file, or letting people accept and reject each part. Use code-diff.",
    "Code that did not change. Use code-block.",
    "Saying yes or no to what an AI agent wants to do. Use approval queue.",
  ],
  examples: [
    {
      title: "Code review",
      description: "Press a line number, or drag over a few, to comment. Apply the suggestion of Owen, then undo it. Nothing goes out before you finish your review.",
      file: "examples/code-review/basic.tsx",
    },
  ],
  parts: [
    {
      name: "CodeReview",
      props: [
        { name: "change", type: "ChangeRequest", description: "Leave it out while you load. The title, author, branches and what others said: { id, title, text, author, branch, into, reviews }." },
        { name: "files", type: "ReviewFile[]", description: "Leave it out while you load. The changed files with their whole text, before and after." },
        { name: "threads", type: "ReviewThread[]", description: "Leave it out while you load. The comments that are already sent. You can pass new ones at any time." },
        { name: "viewer", type: "ReviewPerson", description: "Who is looking. People can edit their own comments, and cannot approve their own change." },
        { name: "canApply", type: "boolean", default: "true", description: "Shows the button that puts a suggestion in the code. For the author, and others who may change the branch." },
        { name: "onSend", type: "(review: OutgoingReview) => unknown", description: "Gets { verdict, summary, comments } once, when the review is sent. Return a promise. When it fails, everything stays to send again." },
        { name: "onUpdate", type: "(update: ReviewUpdate) => unknown", description: "Gets what is saved at once. Type is view, resolve, edit or apply. Return a promise. When it fails, it goes back." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when change, files or threads are missing." },
        { name: "locale", type: "string", default: '"en-US"', description: "How the days of the comments are written." },
      ],
    },
    {
      name: "ReviewFile",
      description: "The data of one file, not a component.",
      props: [
        { name: "path", type: "string", description: "The path now. It must be different for each file." },
        { name: "before, after", type: "string", description: "The whole text. Leave before out for a new file, after for a deleted one, and both for a file that is not text." },
        { name: "movedFrom", type: "string", description: "The old path, when the file was renamed or moved." },
        { name: "viewed", type: "boolean", default: "false", description: "The viewer marked it as viewed. It starts folded." },
      ],
    },
    {
      name: "ReviewThread",
      description: "Comments on the same lines. Data, not a component.",
      props: [
        { name: "path, side, from, to", type: "ReviewPlace", description: "The lines, starting at 1. Side is after, or before for lines that were removed." },
        { name: "comments", type: "ReviewComment[]", description: "Each has { id, author, text, at, suggestion, applied }. The text is markdown, at is a day such as 2026-03-10." },
        { name: "resolved", type: "boolean", default: "false", description: "Folds it to one line." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow, Home, End", action: "Goes through the lines of a file. Tab goes to the comments and out." },
    { keys: "Shift + Up / Down arrow", action: "Picks more lines. Escape lets them go." },
    { keys: "Enter or Space", action: "Comments on the line, or on the lines you picked." },
    { keys: "Ctrl + Enter or ⌘ + Enter", action: "Adds what you wrote." },
    { keys: "Escape", action: "Closes a comment box when nothing in it would be lost." },
    { keys: "N / Shift + N", action: "Goes to the next or the last open comment, also in another file." },
    { keys: "F / Shift + F", action: "Goes to the next or the last file." },
    { keys: "V", action: "Marks the file as viewed, or takes the mark away." },
  ],
  accessibility: [
    "The letter keys only work while the focus is in the block, and never while people type.",
    "Each line has a button with its number, and says if the line was added or removed. The lines of a file are one stop for Tab.",
    "After a comment is added or cancelled, the focus is back on its line. After resolving, it is on the line the thread folded to.",
    "What just happened is read out, such as a draft that was added or deleted, with a button to undo.",
    "Added and removed lines differ by sign, a green or red tint and crossed out words, and screen readers get them as ins and del.",
    "On touch screens people tap a line anywhere, not only its small number, and the main buttons are 44 pixels high.",
  ],
  aiNotes: [
    "onSend and onUpdate have to save on your server. Throw an error when it did not work, and the block says so and keeps what people wrote.",
    "Pass the whole text of each file. The block finds the changed lines itself, so do not pass a patch.",
    "The line numbers of a thread count in the before and after you pass. When the branch gets new code, load files and threads again from the same version, or comments will be on the wrong lines.",
    "Suggestions with applied: true are put on top of after. When your server has made a commit out of one, pass the new after and leave applied away, or it is in the code twice. onUpdate with type apply gets the whole new text of the file, also when people undo it.",
    "New comments only arrive in onSend, all together. Save them with the id they have there. When they come back in threads with the same id, they are not shown twice.",
    "A comment in onSend with a place starts a new thread. Without one it is an answer in the thread of threadId.",
    "Drafts live in the page and are gone after a reload. Save them yourself if your people write long reviews.",
    "The words say that a change waits until it is approved. Check that, and who may approve, on your server.",
  ],
  related: ["code-diff", "code-block", "approval-queue", "comments"],
};
