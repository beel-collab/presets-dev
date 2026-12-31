import type { ComponentDocs } from "./types";

export const aiWriter: ComponentDocs = {
  name: "ai-writer",
  whenToUse: ["Writing emails, posts, notices or notes, with help for a few words at a time."],
  whenNotToUse: [
    "Questions about a page. Use the AI side panel.",
    "Text with bold words, links or pictures. This is plain text. Use an editor library, and take the change view from here.",
    "Changes in code. Use code-diff.",
  ],
  examples: [
    {
      title: "AI writer",
      description: "Accept the change, then select a few words and press Shorter. Ctrl + Z or ⌘ + Z takes a change back, like typing.",
      file: "examples/ai-writer/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AiWriter",
      props: [
        { name: "title", type: "string", description: "The title when the page opens." },
        { name: "text", type: "string", description: "The text when the page opens. Plain text, with an empty line between paragraphs." },
        { name: "rewrite", type: "RewriteText", description: "Gets { text, wish, before, after, signal } and gives back a promise of the new words. Throw an error when it did not work, and people can try again." },
        { name: "onChange", type: "(page: { title: string; text: string }) => void", description: "Called while people type, and after a change was accepted or undone. Keep the page here." },
        { name: "suggestion", type: "{ start: number; end: number; words: string }", description: "A change that waits for an answer when the page opens." },
      ],
    },
  ],
  keyboard: [
    { keys: "Shift + arrows, then Tab", action: "Selects words, then goes to the box that changes them." },
    { keys: "Enter", action: "In the box: asks for the change. On Accept: accepts it." },
    { keys: "Escape", action: "Closes the box, stops the work, or refuses the change." },
    { keys: "Ctrl + Z or ⌘ + Z", action: "Takes back an accepted change, and then the typing before it." },
  ],
  accessibility: [
    "The text is a normal text field, so spell check, dictation and screen readers work as usual.",
    "Old words are marked as deleted and new words as inserted.",
    "When a change arrives, it is read out and the focus is on Accept. People who type somewhere else at that moment keep their cursor. After an answer, the cursor is back in the text.",
    "On phones the text does not take the focus by itself, because that would open the keyboard.",
  ],
  aiNotes: [
    "rewrite calls your server. The ready wishes, such as Shorter, are at the top of ai-writer.tsx.",
    "Give back only the new words, as plain text. No quotes around them, no markdown, no sentence such as Here is your text.",
    "Send before and after to your AI too, so the new words fit into the sentence.",
    "When the new words are the same as the old ones, people read that nothing has to change. Throw an error only when something went wrong.",
    "Pass signal to fetch, so stop also ends the request.",
    "title and text are only read when the page opens. To show another page, give the component a new key.",
    "Save in onChange, but wait a moment after the last call. It is called for every letter. The block does not say that something is saved or not, so your page has to.",
  ],
  related: ["ai-side-panel", "code-diff", "prompt-input", "prompt-editor"],
};
