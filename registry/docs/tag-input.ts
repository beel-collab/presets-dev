import type { ComponentDocs } from "./types";

export const tagInput: ComponentDocs = {
  name: "tag-input",
  whenToUse: ["Typing or pasting several short values, such as emails, topics or domains."],
  whenNotToUse: [
    "Choosing from a fixed list. Use a multi-select.",
    "One value. Use an input.",
    "Whole sentences. Use a textarea.",
  ],
  examples: [
    { title: "Emails", description: "Paste a list with a mistake in it. The wrong one stays in the box.", file: "examples/tag-input/basic.tsx" },
    { title: "Required in a form", file: "examples/tag-input/form.tsx" },
    { title: "Disabled", file: "examples/tag-input/disabled.tsx" },
  ],
  parts: [
    {
      name: "TagInput",
      props: [
        { name: "defaultValue", type: "string[]", default: "[]", description: "The tags it starts with." },
        { name: "value", type: "string[]", description: "The tags, when you control them." },
        { name: "onValueChange", type: "(value: string[]) => void", description: "Called with all tags when one is added or removed." },
        { name: "validate", type: "(tag: string) => string | undefined", description: "Returns what is wrong with a tag, or nothing when it is fine." },
        { name: "separator", type: "RegExp", default: "/[,;\\t\\r\\n]+/", description: "What ends a tag, while typing and in pasted text." },
        { name: "placeholder", type: "string", description: "Shown while there are no tags." },
        { name: "required", type: "boolean", default: "false", description: "At least one tag is needed to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the whole field." },
        { name: "readOnly", type: "boolean", default: "false", description: "People can look, but not change it." },
        { name: "...props", type: "input props", description: "Everything else goes to the input, such as inputMode." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or comma", action: "Turns the text into a tag. Enter in an empty box submits the form." },
    { keys: "Backspace", action: "In an empty box: selects the last tag. Press it again to remove it." },
    { keys: "Left / Right arrow", action: "Moves between the tags, and back to the box." },
    { keys: "Enter on a tag", action: "Puts it back in the box to change it. A double click does the same." },
  ],
  accessibility: [
    "Added tags and tags that are already there are announced.",
    "What is wrong is read out, and the box is marked as invalid.",
    "When a tag is removed, the focus moves to the next one, or to the box.",
  ],
  aiNotes: [
    "validate returns the message itself, or undefined. It does not return true or false. Say which tag is wrong in the message.",
    "The separator is a comma, semicolon, tab or new line. Add \\s for values without spaces, such as emails.",
    "value only has tags that passed validate. Wrong text stays in the box, and the form does not submit until it is fixed or removed.",
    "Text is also turned into a tag when people leave the box.",
    "Tags that differ only in capital letters count as the same.",
    "A form gets one entry for each tag, so read them with formData.getAll(name). onFormSubmit of Form gives an array.",
    "A validate function needs a file with \"use client\".",
  ],
  related: ["multi-select", "input", "field"],
};
