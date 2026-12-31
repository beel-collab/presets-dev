import type { ComponentDocs } from "./types";

export const infoTip: ComponentDocs = {
  name: "info-tip",
  whenToUse: [
    "A number or a word that some people know and others do not.",
    "When the explanation is one to three short sentences.",
  ],
  whenNotToUse: [
    "Something everybody has to read. Write it on the page.",
    "The name of an icon button. Use a tooltip.",
    "A form, a list or several actions. Use a popover.",
    "A better label would do. Try that first.",
  ],
  examples: [
    { title: "Next to a number", description: "Point at the small i, press it, or go there with Tab.", file: "examples/info-tip/basic.tsx" },
    { title: "A word in a text", description: "The word itself opens the explanation. The first one has a link in it.", file: "examples/info-tip/word.tsx" },
    { title: "Next to a label", file: "examples/info-tip/field.tsx" },
  ],
  parts: [
    {
      name: "InfoTip",
      description: "The small i, or an underlined word, and its explanation.",
      props: [
        { name: "label", type: "string", description: 'What it explains, such as "Return rate". Screen readers say it.' },
        { name: "children", type: "ReactNode", description: "The explanation. It may have a link." },
        { name: "word", type: "ReactNode", description: "Shows this word with a dotted line in place of the small i." },
        { name: "side, align", type: "string", default: '"top", "center"', description: "Where it opens. It moves to the other side when there is no room." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Opens it when focus arrives, and closes it when focus leaves. With a link inside, goes to the link first." },
    { keys: "Enter or Space", action: "Closes and opens it." },
    { keys: "Esc", action: "Closes it. Focus stays where it was." },
  ],
  accessibility: [
    "It is a real button, so it works with a tap on phones and with screen readers. A tooltip does not.",
    "Screen readers hear the explanation when focus arrives.",
    "The target is 24 pixels wide, and 44 on touch screens, without moving the text around it.",
    "People can move the mouse into the box, for example to press a link.",
  ],
  aiNotes: [
    "Do not hide anything people need in here, such as a price or a warning. Many will never open it.",
    "Put it next to a label, not inside it. A button inside a label changes what a press on the label does.",
    "Do not put it inside another button or link. Place it beside that.",
    "label is the thing it explains, not the text of the explanation.",
    "One or two on a screen help. One on every line is noise.",
  ],
  related: ["tooltip", "popover", "hover-card", "field"],
};
