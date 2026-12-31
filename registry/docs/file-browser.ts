import type { ComponentDocs } from "./types";

export const fileBrowser: ComponentDocs = {
  name: "file-browser",
  whenToUse: ["Files that people keep in folders and look after themselves: documents of a customer, material for a project, a shared drive."],
  whenNotToUse: [
    "Only sending a few files with a form. Use the file upload.",
    "A narrow list of files or pages next to something else, such as in a code editor. Use the tree view.",
    "Records with many columns to filter and add up. Use the data table.",
  ],
  examples: [{ title: "File browser", description: "Pull a file over a folder, and keep holding to go inside.", file: "examples/file-browser/basic.tsx" }],
  parts: [
    {
      name: "FileBrowser",
      props: [
        { name: "files", type: "BrowserFile[]", description: "All files and folders, in any order. Each has an id, a name, a changed day, and the id of its folder. Pass a new array when something changed on the server. Leave it out while you load." },
        { name: "title", type: "string", default: '"Files"', description: "The name of the first level." },
        { name: "defaultFolder", type: "string", description: "The id of the folder to start in." },
        { name: "defaultView", type: '"tiles" | "list"', default: '"tiles"', description: "How the files show at first." },
        { name: "onViewChange", type: "(view) => void", description: "Called when people switch, so you can remember it." },
        { name: "onSave", type: "(change: FileChange) => Promise<unknown>", description: "Saves one change: add a folder, change a name or a folder, delete, or restore. Throw an error when it did not work. The change goes back, and people see a message. The next change waits until this one is done." },
        { name: "onUpload", type: "(file, item, { signal, onProgress }) => Promise", description: "Sends one new file. item has the id, the name and the folder. Throw an error when it did not work. The file stays, with a button to try again." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when files are missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. A button calls it." },
        { name: "locale", type: "string", default: '"en-US"', description: "For days, sizes and the order of names." },
        { name: "className", type: "string", description: "For the card. It is 36rem high. Change that here." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys, Home, End", action: "Go to another file and choose it. With Shift, they choose everything on the way." },
    { keys: "Space", action: "Takes the file into the choice, or out of it." },
    { keys: "Cmd or Ctrl + A", action: "Chooses everything here." },
    { keys: "Enter", action: "Opens the folder, or shows the file large. The left and right keys then go to the next file." },
    { keys: "Backspace", action: "Goes up one folder. Alt + ↑ does the same." },
    { keys: "F2", action: "Changes the name. Enter saves it, Escape keeps the old one." },
    { keys: "Delete, or Cmd or Ctrl + Backspace", action: "Deletes what is chosen." },
    { keys: "Cmd or Ctrl + Z", action: "Takes back the last change." },
    { keys: "Letters", action: "Go to the next name that starts with them." },
    { keys: "Escape", action: "Chooses nothing, or puts back the files in the hand." },
  ],
  accessibility: [
    "Files are the rows of a grid. Each row says its name, its kind, its size and its day.",
    "The line at the bottom says how many are chosen, what happened, and what will happen when people let go.",
    "Dragging has another way: “Move to” shows all folders as a tree. It is also in the menu of a right click or a long press.",
    "After moving or deleting, the focus goes to the next file. After Undo, it goes to what came back.",
    "On a phone, a tap opens and the round box chooses. A finger never drags by accident.",
  ],
  aiNotes: [
    "onSave gets { type, files }. For change, each file has its new name and its new folder. Moving and renaming are both a change, and Undo is one more change with the old values.",
    "When a folder is deleted, files also has everything in it. Undo sends restore with the same files, so keep deleted files on the server for a while.",
    "New folders and new files get their id here, in the browser. Save them with this id. If your server makes its own ids, map them in onSave and onUpload.",
    "A file does not call onSave when it is added. onUpload sends it. When it is deleted before it has arrived, signal is aborted.",
    "All files are in one array, so this is for up to about a thousand. For more, load one folder at a time and add the files to the array.",
    "Real pictures need picture, an address of a small version. For the preview, content takes words or a table. href adds an Open button.",
    "Check names, sizes and rights again on the server. The browser only checks for an empty name, a slash and a name that is taken.",
  ],
  related: ["tree-view", "file-upload", "photo-viewer", "data-table", "bulk-actions"],
};
