import type { ComponentDocs } from "./types";

export const badge: ComponentDocs = {
  name: "badge",
  whenToUse: [
    "A status, such as Paid, Draft or Failed.",
    "A short tag, such as New or Beta.",
  ],
  whenNotToUse: [
    "Something people press. Use a button.",
    "Long text. Keep it to one or two words.",
  ],
  examples: [
    { title: "Status in a list", description: "Each status has a color, a sign and a word, so nobody has to know the colors.", file: "examples/badge/status.tsx" },
    { title: "Variants", file: "examples/badge/variants.tsx" },
    { title: "Your own icon, a person or a number", file: "examples/badge/icon.tsx" },
  ],
  parts: [
    {
      name: "Badge",
      props: [
        { name: "variant", type: "\"default\" | \"secondary\" | \"outline\" | \"destructive\" | \"blue\" | \"green\" | \"yellow\" | \"orange\" | \"pink\" | \"purple\" | \"teal\"", default: "\"default\"", description: "The look. The color names are soft tints. destructive is a soft red." },
        { name: "size", type: "\"default\" | \"lg\"", default: "\"default\"", description: "lg has larger text, for a status that is the point of a row or a page." },
        { name: "sign", type: "\"check\" | \"clock\" | \"alert\" | \"cross\" | \"pencil\" | \"dot\"", description: "A small sign before the words." },
        { name: "...props", type: "span props", description: "Everything else is passed to the span." },
      ],
    },
    { name: "badgeVariants", description: "Returns the class names, for a link that should look like a badge." },
  ],
  keyboard: [],
  accessibility: [
    "The text says the status, so it does not rely on color alone. A sign makes it quicker to tell apart for people who do not see the colors.",
  ],
  aiNotes: [
    "Always write the status in words. Do not use an empty colored badge.",
    "Use destructive only for errors or failures.",
    "Give statuses that stand below each other a sign: check for done, clock for waiting, alert for a warning, cross for failed, pencil for a draft. Give it to all of them or to none.",
    "For tags people can remove, use tag-input or chip-group.",
    "Hide your own icons with aria-hidden when the text already says the same thing.",
  ],
  related: ["status-dot", "chip-group", "tag-input"],
};
