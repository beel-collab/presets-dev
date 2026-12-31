import type { ComponentDocs } from "./types";

export const shareSheet: ComponentDocs = {
  name: "share-sheet",
  whenToUse: ["Sending the link of a public page, such as an article, a product or an event.", "On phones, where people expect a sheet and the share menu of the phone."],
  whenNotToUse: ["Choosing who may open or edit something. Use a share panel, which has people and roles.", "Only copying a link. Use a copy button."],
  examples: [
    { title: "Basic", description: "On phones, More opens the share menu of the phone.", file: "examples/share-sheet/basic.tsx" },
    { title: "Works, and does not", description: "Choose first, then open it and press Team chat or Copy link.", file: "examples/share-sheet/ways.tsx" },
  ],
  parts: [
    {
      name: "ShareSheet",
      props: [
        { name: "trigger", type: "ReactElement", description: "The button that opens it." },
        { name: "title", type: "string", description: "The name of what people share. It is also the subject of the email." },
        { name: "url", type: "string", description: "The whole address, with https." },
        { name: "text", type: "string", description: "A sentence that goes in front of the link in an email or a text message." },
        { name: "image", type: "string", description: "The address of a small picture." },
        { name: "ways", type: "ShareWay[]", description: "More ways, after email and text message. Each has label and icon, and href or onSelect. When onSelect returns a promise, the sheet waits, then says done or failed, two sentences you can write yourself." },
        { name: "write", type: "(text: string) => Promise<void> | void", description: "Your own way to copy the link. When it throws, people get a box to copy it by hand." },
        { name: "heading", type: "string", default: "\"Share\"", description: "The words over the sheet." },
        { name: "onShare", type: "(way: string) => void", description: "Called with the label of the way people took. \"Copy link\" and \"More\" are ways too." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the sheet. On a button, takes that way." },
    { keys: "Tab / Shift + Tab", action: "Moves through the ways and Copy link." },
    { keys: "Esc", action: "Closes the sheet and goes back to the button." },
  ],
  accessibility: [
    "The sheet is a dialog with a title.",
    "Each way has its name in words under the icon.",
    "\"Copied\" is read out. When the browser blocks copying, the link shows as text that is already selected.",
  ],
  aiNotes: [
    "Pass the whole address with https. A path such as \"/post/1\" does not work outside your site.",
    "The share menu of the phone works only on https and localhost. More does not show where there is none, so do not test for it yourself.",
    "Email and Text message are there already. Do not add them again in ways.",
    "For a social site, add a way with href, and put the address through encodeURIComponent.",
    "It only sends a link. It does not change who can open the page.",
  ],
  related: ["share-panel", "copy-button", "drawer", "bottom-sheet"],
};
