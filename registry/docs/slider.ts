import type { ComponentDocs } from "./types";

export const slider: ComponentDocs = {
  name: "slider",
  whenToUse: [
    "Picking a rough amount from a known range, such as storage, volume or opacity.",
    "Filtering by a range, such as a lowest and a highest price.",
    "Choosing one of a few steps in order, from less to more.",
  ],
  whenNotToUse: [
    "The exact number matters. Use a number field or a money input.",
    "Options with no order. Use a radio group or a select.",
    "A price filter with bars and a count. Use a histogram slider.",
    "A narrow range on a fine scale, such as a salary. Use a lens slider.",
    "Volume or brightness with an icon at both ends. Use an elastic slider.",
  ],
  examples: [
    { title: "Price range", description: "The bars show how many homes there are at each price.", file: "examples/slider/price-range.tsx" },
    { title: "One value", file: "examples/slider/one-value.tsx" },
    { title: "Value bubble", description: "The number shows only while people change it.", file: "examples/slider/volume.tsx" },
    { title: "Stops", description: "The knob holds on to each stop a little.", file: "examples/slider/stops.tsx" },
  ],
  parts: [
    {
      name: "Slider",
      props: [
        { name: "defaultValue", type: "number | number[]", description: "The value at first. Two numbers make a range." },
        { name: "value", type: "number | number[]", description: "The value, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called on every change, also many times during a drag." },
        { name: "onValueCommitted", type: "(value) => void", description: "Called once, when people let go or press a key. Use it to save or search." },
        { name: "min / max", type: "number", default: "0 / 100", description: "The two ends of the track." },
        { name: "step", type: "number", default: "1", description: "The size of one step. The value is always on a step." },
        { name: "largeStep", type: "number", default: "10", description: "How far Shift + arrow and Page Up or Down go." },
        { name: "marks", type: "boolean | { value, label? }[]", default: "false", description: "Small stops on the track. true puts one at every step, or fewer when there are more than a hundred steps." },
        { name: "valueLabel", type: "boolean | (value) => ReactNode", default: "true", description: "The bubble above the knob while it moves. A function changes its text." },
        { name: "thumbLabels", type: "[string, string]", default: "[\"Lowest\", \"Highest\"]", description: "The names of the two ends of a range." },
        { name: "minStepsBetweenValues", type: "number", default: "0", description: "How many steps the ends of a range stay apart." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How the number is written and read out, such as money." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language used for the format." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the slider and blocks changes." },
        { name: "...props", type: "Base UI Slider.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move by one step." },
    { keys: "Shift + arrow, Page Up / Page Down", action: "Move by a large step." },
    { keys: "Home / End", action: "Go to the lowest or highest value. In a range, to the other knob." },
    { keys: "Tab", action: "Moves between the two knobs of a range." },
  ],
  accessibility: [
    "Each knob is a real range input, so screen readers and phones know it.",
    "The number is read with its format, and a stop with a label is read as that label.",
    "The press area is taller than the track, and 44px on touch screens.",
    "The knob does not glide for people who prefer less motion.",
  ],
  aiNotes: [
    "Use onValueCommitted, not onValueChange, for anything slow such as a search or a save.",
    "One value is a number and a range is an array of two. Do not mix them: the type of value and defaultValue decides how many knobs there are.",
    "In a Field, one value is labeled by FieldLabel. For a range, also set thumbLabels, because each knob needs its own name.",
    "A form sends a range as two entries with the same name. Read them with formData.getAll(name).",
    "When the number matters after people let go, write it next to the label and set valueLabel to false. The bubble only shows during a change.",
    "The bars in the price example are part of the example, not of the component. The histogram slider has them built in, with the count.",
    "Horizontal only.",
  ],
  related: ["histogram-slider", "lens-slider", "elastic-slider", "number-field", "money-input", "radio-group", "field"],
};
