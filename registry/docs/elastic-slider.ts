import type { ComponentDocs } from "./types";

export const elasticSlider: ComponentDocs = {
  name: "elastic-slider",
  whenToUse: ["Volume, brightness or text size, where people go by ear or eye and not by number.", "Players, room controls and reading settings, also on a phone."],
  whenNotToUse: [
    "A form with an amount, a range or stops. Use a slider, which has a knob, marks and a bubble with the value.",
    "The exact number matters. Use a number field.",
    "On or off. Use a switch.",
  ],
  examples: [
    { title: "Volume and light", description: "Pull the bar past its end and let go.", file: "examples/elastic-slider/basic.tsx" },
    { title: "Text size", description: "In a Field, with steps of one.", file: "examples/elastic-slider/text-size.tsx" },
  ],
  parts: [
    {
      name: "ElasticSlider",
      props: [
        { name: "aria-label", type: "string", description: "What it changes. In a Field, FieldLabel does this." },
        { name: "start / end", type: "ReactNode", description: "The icons for the lowest and the highest value. They are pushed along at the ends." },
        { name: "defaultValue", type: "number", default: "min", description: "The value at first." },
        { name: "value", type: "number", description: "The value, when you control it." },
        { name: "onValueChange", type: "(value: number) => void", description: "Called on every change, also many times during a drag." },
        { name: "onValueCommitted", type: "(value: number) => void", description: "Called once, when people let go or press a key. Use it to save." },
        { name: "min / max", type: "number", default: "0 / 100", description: "The two ends." },
        { name: "step", type: "number", default: "1", description: "The size of one step." },
        { name: "largeStep", type: "number", default: "10", description: "How far Shift + arrow and Page Up or Down go." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How the number is read out, such as a percentage." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks changes." },
        { name: "...props", type: "Base UI Slider.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move by one step. At the end the bar gives a small push." },
    { keys: "Shift + arrow, Page Up / Page Down", action: "Move by a large step." },
    { keys: "Home / End", action: "Go to the lowest or highest value." },
  ],
  accessibility: [
    "It is a real range input, so screen readers and phones know it.",
    "The icons are only a hint. The name comes from the label.",
    "The press area is 44px high on touch screens, more than the bar.",
    "It does not stretch for people who prefer less motion.",
  ],
  aiNotes: [
    "One number only. For a range with two handles, use the slider.",
    "It shows no number. When people need one, write it next to the label, as in the first example.",
    "For a value from 0 to 1, set step and largeStep too, such as 0.01 and 0.1. The default step is 1.",
    "Icons are 20px. Give both ends an icon of the same kind, so people see less and more.",
    "The stretch only shows. The value never goes past min or max.",
  ],
  related: ["slider", "audio-player", "scrub-input", "switch", "field"],
};
