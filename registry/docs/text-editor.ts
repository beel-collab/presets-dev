import type { ComponentDocs } from "./types";

export const textEditor: ComponentDocs = {
  name: "text-editor",
  whenToUse: ["Longer texts with headings, lists and links, such as notes, a comment or a help article.", "People who do not know Markdown, when you want to save Markdown."],
  whenNotToUse: [
    "Plain text without bold or links. Use a textarea.",
    "A message to an AI. Use prompt-input.",
    "Only showing a text. Use markdown.",
    "Tables, pictures or several people in one text at the same time. Use a library made for that.",
  ],
  examples: [
    { title: "Basic", description: "Type “- ” or “## ” at the start of a line. Then switch to Markdown or HTML to see what you wrote.", file: "examples/text-editor/basic.tsx" },
    { title: "Comment", description: "The text it gives you goes straight into Markdown.", file: "examples/text-editor/comment.tsx" },
  ],
  parts: [
    {
      name: "TextEditor",
      props: [
        { name: "aria-label", type: "string", description: "What the text is, such as “Meeting notes”. Use aria-labelledby when there is a visible label." },
        { name: "defaultValue", type: "string", description: "The text to start with, as Markdown." },
        { name: "onValueChange", type: "(markdown: string) => void", description: "Called with the text as Markdown on every change. An empty editor gives an empty string." },
        { name: "placeholder", type: "string", description: "A short hint while it is empty." },
        { name: "name", type: "string", description: "The name sent with the form. The form gets the Markdown." },
        { name: "views", type: "boolean", default: "false", description: "Shows a switch under the text, to see it as Markdown and as HTML, and to copy that." },
        { name: "aria-invalid", type: "boolean", description: "Shows the error color. Point aria-describedby to the error text." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the editor and blocks typing." },
        { name: "...props", type: "div props", description: "Everything else goes to the box around the toolbar and the text." },
      ],
    },
  ],
  keyboard: [
    { keys: "⌘B, ⌘I, ⌘⇧X", action: "Bold, italic and strikethrough. With Ctrl on Windows and Linux, as for all others here." },
    { keys: "⌘E", action: "Code. The right arrow at its end goes on with normal text." },
    { keys: "⌘K", action: "Adds a link, or changes the one the cursor is in." },
    { keys: "⌘⌥1, ⌘⌥2, ⌘⌥0", action: "Heading, small heading and normal text." },
    { keys: "⌘⇧8, ⌘⇧7", action: "Bulleted and numbered list." },
    { keys: "Tab, Shift+Tab", action: "In a list, moves the item one level in or out. Anywhere else, and when there is no level to go to, it moves to the next control." },
    { keys: "Backspace", action: "At the start of a heading, a quote or a list item, makes it plain text." },
    { keys: "Shift+Enter", action: "A new line in the same paragraph." },
    { keys: "Arrow keys", action: "In the toolbar, move between the buttons. It is one Tab stop." },
  ],
  accessibility: [
    "The text is a text box with more than one line, with the name you give it.",
    "The toolbar buttons say if they are on, and follow the cursor.",
    "Tab never gets stuck in a list, because the first item has no level to go to.",
  ],
  aiNotes: [
    "It keeps its own text. defaultValue is read once. To empty it or to load another text, change the key, as the comment example does.",
    "Save the Markdown and show it with the markdown component. HTML is never saved, so there is nothing to clean.",
    "It uses the editing commands of the browser (execCommand), so undo, spell checking and typing in every language work without a library. Do not replace them with changes to the page, because that breaks undo.",
    "views is for people who take the text somewhere else, such as into a readme or an email. Leave it out for comments.",
    "When you need the HTML in your code, call markdownToHtml(markdown) from text-editor-markdown.ts. HTML in the text shows as text, so it is safe to show.",
    "The largest heading is ## because the page has its own title. A # in the text you load becomes ##.",
    "It knows headings, lists, quotes, code, links, bold, italic and strikethrough. Pictures and tables in the text you load are not kept as such, so do not open those texts in it.",
    "Pasted text loses its colors, fonts and pictures. Links that could run code are left out.",
    "It is 9 rem to 28 rem high and then scrolls. Change that with className=\"[&_[role=textbox]]:max-h-none\".",
  ],
  related: ["markdown", "textarea", "inline-edit", "prompt-input"],
};
