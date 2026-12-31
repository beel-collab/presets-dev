import type { ComponentDocs } from "./types";

export const fileUpload: ComponentDocs = {
  name: "file-upload",
  whenToUse: ["Adding files to a form, such as screenshots, documents or an import.", "Files that take a moment to send, so people can go on with the form."],
  whenNotToUse: ["A photo of a person or a team. Use an avatar upload, so people can move and zoom it."],
  examples: [
    { title: "Basic", description: "One file is there, one is on its way, and one did not arrive. Add your own: drop, paste or choose.", file: "examples/file-upload/basic.tsx" },
    { title: "Saved files", description: "Starts with files that are on the server. New ones fail once here, so you can try again.", file: "examples/file-upload/saved.tsx" },
    { title: "One file", description: "A new file takes the place of the old one.", file: "examples/file-upload/single.tsx" },
  ],
  parts: [
    {
      name: "FileUpload",
      props: [
        { name: "upload", type: "(file: File, { signal, onProgress }) => Promise<string>", description: "Sends one file and returns its id or address. Throw an Error to show its message. Required." },
        { name: "accept", type: "string", description: 'The types people can choose, such as "image/*,.pdf".' },
        { name: "maxSize", type: "number", description: "The largest size of one file, in bytes." },
        { name: "maxFiles", type: "number", description: "With 1, a new file takes the place of the old one." },
        { name: "defaultFiles", type: "(File | { name, size, result, preview? })[]", description: "Files that are already on your server. A File is sent right away, such as one people dropped on another page." },
        { name: "onValueChange", type: "(results: string[]) => void", description: "Called with what the uploads returned, when a file is done or removed." },
        { name: "wholePage", type: "boolean", default: "true", description: "Files can be dropped and pasted anywhere on the page." },
        { name: "hint", type: "string", description: "The line under the text. It says the types and the size when left out." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form when there is no file." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks adding and removing." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets how sizes and percentages are written." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the drop area, opens the file window." },
    { keys: "Tab", action: "Moves through the buttons of each file." },
    { keys: "Ctrl + V", action: "Adds a copied picture or file." },
  ],
  accessibility: [
    "Files that are added, uploaded, refused or removed are announced.",
    "Each button says which file it is for.",
    "After removing a file, focus moves to the next one, or back to the drop area.",
  ],
  aiNotes: [
    "upload is required and nothing is sent without it. The ones in the examples are fake.",
    "fetch cannot report how much is sent. Use XMLHttpRequest with upload.onprogress for real progress, and stop it when signal is aborted.",
    "Return an id or address without spaces. The form gets all of them as one text with spaces between, so split it on your server.",
    "accept and maxSize only help people. Check the type and the size again on your server.",
    "Removing a file does not delete it on your server. Compare the results when the form is saved.",
    "The form cannot be sent while files are uploading, or when one failed. Put <FieldError /> in the Field, so people see why.",
    "With more than one on a page, set wholePage={false} on all but one.",
  ],
  related: ["avatar-upload", "field", "progress", "file-browser", "knowledge-base", "thumbnail"],
};
