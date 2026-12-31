import type { ComponentDocs } from "./types";

export const signaturePad: ComponentDocs = {
  name: "signature-pad",
  whenToUse: ["Signing an agreement, a delivery or a form on the screen."],
  whenNotToUse: [
    "Agreeing to simple terms. Use a checkbox.",
    "Signatures that need a strong legal proof. Use a signing service that checks who signs.",
    "Sketches with colors. Use a drawing pad.",
  ],
  examples: [
    { title: "Basic", description: "Starts with a signature that was saved before. Replay writes it again. Undo takes away one line. Clear it to draw your own.", file: "examples/signature-pad/basic.tsx" },
    { title: "Your own buttons", description: "Get the SVG after each line, and make a PNG from it in your own code.", file: "examples/signature-pad/download.tsx" },
  ],
  parts: [
    {
      name: "SignaturePad",
      props: [
        { name: "defaultValue", type: "string", description: "A signature this pad made before, as SVG text. People can undo it line by line." },
        { name: "onValueChange", type: "(svg: string | null) => void", description: "Called after each line, with the signature as SVG text. Null when it is empty." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too. The form gets the SVG text." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form when it is empty." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks drawing and typing." },
        { name: "replay", type: "boolean", default: "false", description: "Adds a button that writes a drawn signature again, line by line. It is not there for people who asked for less movement." },
        { name: "fileName", type: "string", description: "Adds a Save menu with PNG and SVG. The file gets this name, without the ending." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
    { name: "signatureToPng", description: "A function: signatureToPng(svg, width). Returns a PNG as a Blob, 1200 pixels wide when you leave out the width." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the button to type a name instead, then to replay, undo, clear and save." },
    { keys: "Ctrl + Z", action: "Takes away the last line, while focus is in the pad." },
  ],
  accessibility: [
    "People who cannot draw type their name. That gives a signature too.",
    "When the signature is missing, focus moves to the button to type a name.",
    "Undo and clear are announced. They are always in the same place, and focus stays on them.",
  ],
  aiNotes: [
    "The value is SVG text with black ink and nothing behind it, cut to the ink. Show it on a light background.",
    "Clean the SVG on your server before you show it to others, or show it in an img tag. Anyone can send other SVG text to your server.",
    "A typed name uses a handwriting font of the device. Save it as a PNG with signatureToPng when it has to look the same everywhere.",
    "defaultValue only reads signatures from this pad, and ignores everything else in the text. To start again from your code, give the pad a new key.",
    "For Replay and Save, pass replay and fileName. Do not build your own buttons for them.",
    "A picture of a signature does not prove who signed. Also save the time and the account.",
    "On phones the pad does not scroll the page, so leave some room next to it.",
  ],
  related: ["field", "checkbox", "file-upload", "drawing-pad"],
};
