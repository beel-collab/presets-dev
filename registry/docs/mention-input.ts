import type { ComponentDocs } from "./types";

export const mentionInput: ComponentDocs = {
  name: "mention-input",
  whenToUse: [
    "Writing to a team, when people name each other: a comment, a note, an update.",
    "A text that points at things in your product, such as #2041 for an issue, and you need their ids.",
  ],
  whenNotToUse: [
    "Writing to an AI, with files, a stop button and tools. Use prompt-input.",
    "Picking people without a text around them. Use multi-select.",
    "Text with bold, lists or links. Use text-editor.",
    "A whole talk with answers. Use the comments block, which has this box in it.",
  ],
  examples: [
    { title: "Basic", description: "Type @ or #, choose a name, then delete it with one press.", file: "examples/mention-input/basic.tsx" },
    { title: "People from a server", description: "It asks while people type. Before that it shows a few suggestions.", file: "examples/mention-input/server.tsx" },
    { title: "Enter sends", description: "Your own name stands out in what others wrote.", file: "examples/mention-input/enter.tsx" },
  ],
  parts: [
    {
      name: "MentionInput",
      props: [
        { name: "lists", type: "{ [sign]: MentionList }", description: "One list for each sign, such as { \"@\": { label: \"People\", items: people } }." },
        { name: "value, defaultValue", type: "{ text, mentions }", description: "The plain text, and who is named in it: { sign, id, name, start }[]. Start with noMentions." },
        { name: "onValueChange", type: "(value: MentionValue) => void", description: "Called with the text and the mentions together, on every change." },
        { name: "enterSends", type: "boolean", default: "false", description: "Enter sends the form around the box. Without it, Ctrl or ⌘ + Enter does." },
        { name: "side", type: '"top" | "bottom"', default: '"bottom"', description: "Where the list opens when there is room." },
        { name: "className", type: "string", description: "Changes the box. It is 6 rem to 18 rem high: use min-h-10 for one line, max-h-96 for more." },
        { name: "ref, ...props", type: "textarea props", description: "Go to the text field, such as placeholder, maxLength, required or aria-label." },
      ],
    },
    {
      name: "MentionList",
      description: "One entry in lists. Data, not a component.",
      props: [
        { name: "label", type: "string", description: "What is in the list, such as “People”. Screen readers say it." },
        { name: "items", type: "{ id, name, description? }[]", description: "Everything people can choose. With search, only what shows before they type." },
        { name: "search", type: "(text, signal) => Promise<item[]>", description: "Asks your server while people type." },
        { name: "icon", type: "(item) => ReactNode", description: "A small picture in front of the name, such as an avatar." },
        { name: "onlyAtStart", type: "boolean", default: "false", description: "Only opens at the start of the text. For commands." },
      ],
    },
    {
      name: "MentionText",
      description: "Shows a saved text with its names. It is in mention-input-text.tsx and also works in a server component.",
      props: [
        { name: "value", type: "{ text, mentions }", description: "What you saved from the box." },
        { name: "href", type: "(mention) => string | undefined", description: "The page of a person or thing. The name is then a link." },
        { name: "me", type: "string", description: "The id of the person who reads it. Their own name stands out." },
      ],
    },
    {
      name: "trimMentions, readMentionForm, splitMentions",
      description: "Small functions in mention-input-value.ts, also for the server. They take away spaces around the text, read the box out of a sent form, and cut the text into pieces to draw it yourself.",
    },
  ],
  keyboard: [
    { keys: "@ or another sign", action: "Opens its list at the start of a word. It does not open inside an email address." },
    { keys: "Up / Down arrow", action: "Moves through the open list." },
    { keys: "Enter or Tab", action: "Picks the marked name and adds a space. A comma or a point after it takes the place of that space." },
    { keys: "Esc", action: "Closes the list. The sign stays in the text." },
    { keys: "Left / Right arrow", action: "Goes over a name in one step." },
    { keys: "Backspace or Delete", action: "Next to a name, deletes all of it. Undo brings it back as a name." },
    { keys: "Ctrl + Enter or ⌘ + Enter", action: "Sends the form around the box." },
  ],
  accessibility: [
    "It is a real <textarea>, so spell checking, undo, dictation and input methods work as usual.",
    "While the list is open, screen readers hear the marked name and how many there are.",
    "Enter does not pick or send while people write Japanese, Chinese or Korean. A wide ＠ opens the list too.",
    "With enterSends, Enter still makes a new line on phones, because they have no Shift + Enter. Add a button that sends.",
    "Inside a Field, the label, hint and error belong to the text field.",
  ],
  aiNotes: [
    "Save the whole value, text and mentions, not only the text. The text alone does not say who was named, and two people can have the same name.",
    "Show saved text with MentionText. Do not look for names in the text yourself, and never put the text in the page as HTML.",
    "Send notifications from value.mentions on your server. Check there that each id is real and may read the text. The name is what people saw when they wrote it.",
    "Do not trim or change the text by itself, because the mentions hold places in it. Use trimMentions before saving.",
    "A form gets the text under its name, and the mentions as JSON under the name plus “-mentions”. readMentionForm(formData, name) reads both. onFormSubmit of Form only gives you the text, so take the value from your state there.",
    "To send, put it in a form with a submit button and use onSubmit. Do not write your own Enter handler: the list and input methods need that key first.",
    "search waits for a pause, stops old requests and ignores late answers. Do not add your own debounce. Pass the signal to fetch, and throw when response.ok is false.",
    "A name that is typed or pasted by hand is only text. Just names from the list, which have a color, are mentions.",
  ],
  related: ["prompt-input", "comments", "textarea", "field", "multi-select"],
};
