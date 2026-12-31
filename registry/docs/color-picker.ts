import type { ComponentDocs } from "./types";

export const colorPicker: ComponentDocs = {
  name: "color-picker",
  whenToUse: [
    "Letting people choose any color, such as a brand color, a label or a theme.",
  ],
  whenNotToUse: [
    "A few fixed colors. Use a radio group with a swatch and a name for each.",
  ],
  examples: [
    { title: "Accent color", description: "Colors below the line in the area can be read on the page.", file: "examples/color-picker/accent-color.tsx" },
    { title: "In a form", file: "examples/color-picker/in-a-form.tsx" },
  ],
  parts: [
    {
      name: "ColorPicker",
      description: "A button with the color, which opens the panel. Works inside a Field.",
      props: [
        { name: "defaultValue", type: "string", default: "\"#000000\"", description: "The color at first. Reads hex, rgb(), hsl() and oklch()." },
        { name: "value", type: "string", description: "The color, when you control it." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called on every change with a hex color. With opacity it has 8 digits." },
        { name: "opacity", type: "boolean", default: "true", description: "false leaves out the opacity." },
        { name: "background", type: "string", description: "The color behind the text. Shows in words if the picked color can be read on it, and offers a fix." },
        { name: "swatches", type: "string[]", description: "Colors to choose from with one press." },
        { name: "onSwatchesChange", type: "(swatches: string[]) => void", description: "Adds a button to save the current color, or to remove it when it is saved." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the button and blocks it." },
      ],
    },
    {
      name: "ColorPanel",
      description: "The same panel without the button. It takes the same color props, but no name: it is not a form field.",
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the panel. Esc closes it." },
    { keys: "Left / Right arrow", action: "In the area, changes the saturation by 1%. With Shift, by 10%." },
    { keys: "Up / Down arrow", action: "In the area, changes the brightness by 1%. With Shift, by 10%." },
    { keys: "Home / End, Page Up / Page Down", action: "In the area, go to no or full saturation, and change the brightness by 10%." },
    { keys: "Up / Down arrow in the code", action: "Changes the number next to the caret. With Shift, by 10." },
    { keys: "Enter in the code", action: "Uses the code. It takes any format." },
  ],
  accessibility: [
    "The area is one slider that reads both numbers, such as “Saturation 60%, brightness 80%”.",
    "The contrast is written in words with its number, and the area points to it.",
    "The button reads the label of its field and the color code.",
    "The line in the area is only a help for the eye. The words say the same.",
  ],
  aiNotes: [
    "The value is always a hex color, also when people type rgb() or oklch(). OKLCH colors that a normal screen cannot show get weaker until they fit.",
    "Set background to the real color behind the text. Without it there is no contrast check.",
    "The panel does not store swatches. Keep them in state and save them on your server in onSwatchesChange.",
    "The button to pick from the screen only shows in browsers that have it, such as Chrome and Edge on a computer.",
    "The check uses the contrast from WCAG 2: 4.5 for normal text, 3 for large text.",
    "Do not use color alone to tell things apart in the page that uses the picked color.",
  ],
  related: ["popover", "slider", "scrub-input", "field"],
};
