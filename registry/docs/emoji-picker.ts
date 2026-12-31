import type { ComponentDocs } from "./types";

export const emojiPicker: ComponentDocs = {
  name: "emoji-picker",
  whenToUse: ["Adding an emoji to a text, such as a message or a comment.", "Choosing an emoji as the icon of a page, a project or a list."],
  whenNotToUse: ["Reacting to a message. Use reactions, which has this picker inside.", "Choosing from a few options you know. Use a toggle group or a select."],
  examples: [
    { title: "Basic", description: "Pick one, or type a word such as “rocket”.", file: "examples/emoji-picker/basic.tsx" },
    { title: "Behind a button", description: "In a popover, next to a text field.", file: "examples/emoji-picker/button.tsx" },
    { title: "An icon for a page", file: "examples/emoji-picker/icon.tsx" },
  ],
  parts: [
    {
      name: "EmojiPicker",
      description: "The search, the list and the skin tones. Put it in a popover, or on the page itself.",
      props: [
        { name: "onPick", type: "({ emoji, name }) => void", description: "Called when people choose one. emoji has the skin tone they chose, name is such as “thumbs up”." },
        { name: "suggested", type: "string[]", description: "What shows at the top until people have used enough of their own. It starts with 16 common ones. Use [] for none." },
        { name: "autoFocus", type: "boolean", default: "false", description: "Puts the cursor in the search field when it opens. Not on touch screens, where the keyboard would cover the list." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Typing", action: "Searches, and marks the best match." },
    { keys: "Down arrow", action: "Goes from the search field into the list, then one row down." },
    { keys: "Arrow keys", action: "Move the mark in the list. The cursor stays in the search field, so people can go on typing." },
    { keys: "Enter", action: "Chooses the marked emoji." },
    { keys: "Esc", action: "Clears the search. Pressed again, it closes the popover around it." },
    { keys: "Tab", action: "Moves to the kinds of emoji, then to the skin tones." },
  ],
  accessibility: [
    "The search field is a combobox, and the emoji are its options with their names.",
    "The number of matches is announced while people search.",
    "Each skin tone has a name, so it is not only a color.",
  ],
  aiNotes: [
    "In a popover, set initialFocus={false} on PopoverContent and autoFocus here, and take the padding away with p-0. The second example shows it.",
    "It does not close the popover and does not put the emoji anywhere. Do both in onPick.",
    "The list of emoji (about 30 KB compressed) loads when the first picker opens, not with the page.",
    "The last 16 emoji used and the skin tone are kept in localStorage under recent-emoji and emoji-tone.",
    "The names are in English. For another language, translate the list in emoji-list.ts. Keep the Unicode notice in that file.",
    "It draws the emoji of the device. Windows shows letters instead of flags, and old devices miss the newest ones.",
  ],
  related: ["reactions", "popover", "combobox", "prompt-input"],
};
