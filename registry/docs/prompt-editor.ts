import type { ComponentDocs } from "./types";

export const promptEditor: ComponentDocs = {
  name: "prompt-editor",
  whenToUse: ["The page where a team writes the prompt behind one AI feature of their product, tries it with real values, and publishes a better version."],
  whenNotToUse: [
    "The box where people talk to an AI. Use prompt-input.",
    "Letters, posts and notes that people write with some help. Use AI writer.",
    "Finding out which of two models people like better. Use model compare.",
    "Checking a prompt against many cases at once. Use test results.",
    "Changes in code. Use code-diff.",
  ],
  examples: [
    {
      title: "Prompt editor",
      description: "Type {{ in the text, and a field for it appears. Then press 4 and 2 on the line of versions: the text shows what would come back, and version 4 still has its own answer.",
      file: "examples/prompt-editor/basic.tsx",
    },
  ],
  parts: [
    {
      name: "PromptEditor",
      props: [
        { name: "name", type: "string", description: "What the prompt does in your product." },
        { name: "versions", type: "PromptVersion[]", description: "Leave it out while you load. Everything that was live, oldest first, as { number, text, by, date, note }. The last one is live now. Use [] when there is none yet." },
        { name: "draft", type: "string", default: "the text of the live version", description: "The text people work on, when you kept one." },
        { name: "values", type: "Record<string, string>", default: "{}", description: "Values to try it with, by the name of the variable." },
        { name: "answers", type: "Partial<Record<number | \"draft\", string>>", default: "{}", description: "Answers that are already there, made with these values, by the number of a version or for the draft." },
        { name: "run", type: "RunPrompt", description: "Gets { prompt, text, values, signal } and gives back the pieces of the answer. In prompt the values are filled in. Throw an error when it fails." },
        { name: "onPublish", type: "PublishPrompt", description: "Gets { number, text, note }, makes it live, and gives back a promise of the saved version. Throw an error when it did not work." },
        { name: "onDraftChange", type: "(text: string) => void", description: "Called for every change of the draft, so you can keep it." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when versions is missing." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "{{", action: "In the text: starts a variable, and brings the closing }} along." },
    { keys: "Ctrl + Enter or ⌘ + Enter", action: "In the text or in a value: tries the prompt." },
    { keys: "Left / Right arrow", action: "On the line of versions: walks through them. The text shows each one." },
    { keys: "Ctrl + Z or ⌘ + Z", action: "In the text: takes back typing, and also a variable that was added with the button." },
  ],
  accessibility: [
    "The prompt is a normal text field, so spell check, dictation and screen readers work as usual. The colors lie behind it.",
    "Each value has a label with the name of its variable. The color only helps the eye.",
    "The versions are one group of radio buttons. Words that would come back are marked as inserted, and words that would go as deleted.",
    "When the answer is complete, that is read out once. After bringing a version back, the focus is on Draft.",
    "On phones, opening Publish does not put the focus into its field, because that would open the keyboard.",
  ],
  aiNotes: [
    "run asks the model and onPublish saves the next version, both on your server.",
    "Call the model on your server, never from the browser with a key. Check there that this person may try and publish.",
    "Your product has to fill in the same {{names}}. Use fillPrompt from prompt-editor-names.ts there too, so both do the same.",
    "Values come from customers. Someone can write orders for the AI into a ticket, so do not let the answer of this prompt do anything without a check.",
    "The draft is only in memory. Save it in onDraftChange, a moment after the last call, and pass it back as draft.",
    "versions, draft and values are only read when the page opens. For another prompt, give the component a new key.",
    "Two people can publish at the same time. Let your server refuse a number that exists already, and throw an error.",
  ],
  related: ["test-results", "model-compare", "ai-writer", "prompt-input", "code-diff"],
};
