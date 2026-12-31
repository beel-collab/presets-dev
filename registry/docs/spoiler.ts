import type { ComponentDocs } from "./types";

export const spoiler: ComponentDocs = {
  name: "spoiler",
  whenToUse: [
    "People may not want to see something yet, such as the end of a film or the answer to a question.",
    "A picture could upset somebody, so they should decide first.",
    "A code or a password should not be readable for everybody who looks at the screen.",
  ],
  whenNotToUse: [
    "Long text that is only shortened. Use an expandable text.",
    "Extra details nobody is surprised by. Use an accordion.",
    "Something this person must not know. Do not send it to the browser at all.",
  ],
  examples: [
    { title: "Words and a picture", description: "Fine dots cover them. A press melts the dots away from that point.", file: "examples/spoiler/basic.tsx" },
    { title: "Codes, with one button for all", description: "open and onOpenChange show and hide them from outside.", file: "examples/spoiler/secrets.tsx" },
  ],
  parts: [
    {
      name: "Spoiler",
      props: [
        { name: "label", type: "string", description: "What a press does, such as \"Show the ending\". With block it is also written on the cover." },
        { name: "children", type: "ReactNode", description: "What is hidden." },
        { name: "block", type: "boolean", default: "false", description: "Covers a whole box, for a picture or a paragraph." },
        { name: "open / defaultOpen", type: "boolean", default: "false", description: "Shown or not, or shown at first." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when people press the cover." },
        { name: "className", type: "string", description: "Goes on the cover and the box. Change the corners or the color here." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the cover." },
    { keys: "Enter / Space", action: "Shows what is under it. Focus goes there." },
  ],
  accessibility: [
    "What is hidden is not read out, not found with the search of the browser and not copied, until people show it.",
    "The cover is a button with its own name, so people know what they are about to see.",
    "After a press, focus goes to what was hidden, so a screen reader reads it.",
    "With less motion the dots stand still, and a press shows everything at once.",
  ],
  aiNotes: [
    "The words are still in the code of the page. For a real secret, leave children empty until onOpenChange, and ask your server then.",
    "The label must not give it away. “Show the ending” is right, “Show that the brother did it” is not.",
    "Give a hidden picture a real alt text. Nobody hears it before the picture is shown.",
    "Without block, children must be text or inline elements. A paragraph or a picture needs block.",
    "Showing is one way. To hide it again, keep open in your state and add a button.",
    "Keep the size of a hidden picture fixed, such as with aspect-video, so the cover has a height while the picture loads.",
  ],
  related: ["expandable-text", "accordion", "password-field", "details-list"],
};
